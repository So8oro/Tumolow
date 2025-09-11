import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

// Custom metrics
const sseLatency = new Trend('sse_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');
const activeConnections = new Gauge('active_sse_connections');
const messagesReceived = new Counter('sse_messages_received');
const connectionDuration = new Trend('sse_connection_duration');
const messagesPerSecond = new Rate('sse_messages_per_second');

export const options = {
  scenarios: {
    // User scaling test
    user_scaling_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '1m', target: 10 },
        { duration: '2m', target: 50 },
        { duration: '2m', target: 100 },
        { duration: '2m', target: 200 },
        { duration: '1m', target: 0 },
      ],
      env: { TEST_TYPE: 'user_scaling', CONNECTION_DURATION: '180' },
    },
    // Message frequency test
    message_frequency_test: {
      executor: 'constant-vus',
      vus: 50,
      duration: '8m',
      startTime: '8m',
      env: { TEST_TYPE: 'message_frequency' },
    },
    // Message size test
    message_size_test: {
      executor: 'constant-vus',
      vus: 50,
      duration: '12m',
      startTime: '16m',
      env: { TEST_TYPE: 'message_size', CONNECTION_DURATION: '180' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<30000'],
    http_req_failed: ['rate<0.05'],
    sse_latency: ['p(95)<1000'],
    error_rate: ['rate<0.05'],
    sse_messages_per_second: ['rate>0.1'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  let connectionDuration = parseInt(__ENV.CONNECTION_DURATION || '180'); // seconds
  
  // Adjust parameters based on test type
  if (testType === 'message_frequency') {
    connectionDuration = 120; // 2 minutes for frequency test
  }
  
  return { testType, connectionDuration };
}

function parseSSEChunks(responseBody, startTime) {
  let messageCount = 0;
  let totalLatency = 0;
  let totalBytes = 0;
  
  if (!responseBody) return { messageCount, totalLatency, totalBytes };
  
  // Split by SSE event boundaries (double newlines)
  const events = responseBody.split('\n\n').filter(event => event.trim());
  
  for (const event of events) {
    const lines = event.split('\n');
    let eventType = '';
    let eventData = '';
    
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventType = line.substring(6).trim();
      } else if (line.startsWith('data:')) {
        eventData = line.substring(5).trim();
      }
    }
    
    if (eventData) {
      totalBytes += eventData.length;
      messageCount++;
      
      try {
        const data = JSON.parse(eventData);
        
        if (data.serverTimestamp) {
          // Use current time as approximation since we can't get exact receive time for each chunk
          const approximateReceiveTime = startTime + (messageCount * 100); // rough estimation
          const latency = approximateReceiveTime - data.serverTimestamp;
          if (latency > 0 && latency < 60000) { // reasonable latency range
            totalLatency += latency;
            sseLatency.add(latency);
          }
        }
      } catch (e) {
        // Some events might not be JSON (like connection events)
        if (eventData !== "Connected to stock data stream") {
          console.warn(`Failed to parse SSE event data: ${eventData.substring(0, 100)}`);
        }
      }
    }
  }
  
  return { messageCount, totalLatency, totalBytes };
}

export default function () {
  const { testType, connectionDuration } = getTestParameters();
  
  const connectionStartTime = Date.now();
  activeConnections.add(1);
  
  // SSE connection with streaming response handling
  const params = {
    headers: {
      'Accept': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
    timeout: `${connectionDuration + 30}s`, // Add buffer
    // Enable response streaming for chunked SSE data
    responseType: 'text',
  };
  
  const url = 'http://host.docker.internal:8080/api/stock/sse';
  
  // Track bytes sent (approximate)
  const requestSize = url.length + JSON.stringify(params.headers).length + 200;
  bytesSent.add(requestSize);
  
  console.log(`VU ${__VU}: Starting SSE connection for ${connectionDuration}s...`);
  
  // Make the SSE connection request
  const response = http.get(url, params);
  
  const connectionEndTime = Date.now();
  const totalConnectionTime = connectionEndTime - connectionStartTime;
  connectionDuration.add(totalConnectionTime);
  activeConnections.add(-1);
  
  // Process the complete response
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'content-type is event-stream': (r) => 
      r.headers['Content-Type'] && r.headers['Content-Type'].includes('text/event-stream'),
    'connection lasted expected duration': (r) => totalConnectionTime >= connectionDuration * 800, // 80% tolerance
    'received streaming data': (r) => r.body && r.body.length > 100,
  });
  
  if (!isSuccess) {
    errorRate.add(1);
    console.error(`VU ${__VU}: SSE connection failed`);
  } else {
    errorRate.add(0);
    
    // Parse SSE chunks and calculate metrics
    const { messageCount, totalLatency, totalBytes } = parseSSEChunks(response.body, connectionStartTime);
    
    console.log(`VU ${__VU}: Received ${messageCount} SSE messages, ${totalBytes} bytes in ${totalConnectionTime}ms`);
    
    messagesReceived.add(messageCount);
    
    // Calculate messages per second
    if (totalConnectionTime > 0) {
      const messagesPerSec = (messageCount * 1000) / totalConnectionTime;
      messagesPerSecond.add(messagesPerSec);
    }
    
    // Add test metadata to metrics
    sseLatency.add(totalConnectionTime, {
      test_type: testType,
      connection_duration: connectionDuration.toString(),
      user_count: __VU.toString(),
      messages_received: messageCount.toString(),
    });
  }
  
  // Brief pause before potential reconnection
  sleep(1);
}

export function handleSummary(data) {
  const summary = {
    ...data,
    sse_analysis: {
      avg_connection_duration: data.metrics.sse_connection_duration?.avg || 0,
      total_messages: data.metrics.sse_messages_received?.count || 0,
      avg_latency: data.metrics.sse_latency?.avg || 0,
      p95_latency: data.metrics.sse_latency?.p95 || 0,
      messages_per_second: data.metrics.sse_messages_per_second?.rate || 0,
      total_bytes_received: data.metrics.bytes_received?.count || 0,
      error_rate: data.metrics.error_rate?.rate || 0,
    }
  };
  
  return {
    'k6-scripts/results/sse_summary.json': JSON.stringify(summary, null, 2),
  };
}