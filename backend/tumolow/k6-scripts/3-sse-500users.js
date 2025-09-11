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
const connectionSuccess = new Rate('sse_connection_success');

export const options = {
  scenarios: {
    // Gradual scaling to 500 concurrent SSE connections
    scaling_to_500_connections: {
      executor: 'ramping-vus',
      startVUs: 10,
      stages: [
        { duration: '2m', target: 50 },   // Warm up
        { duration: '3m', target: 150 },  // Light load
        { duration: '3m', target: 300 },  // Medium load
        { duration: '3m', target: 500 },  // Peak load
        { duration: '5m', target: 500 },  // Sustained peak
        { duration: '2m', target: 0 },    // Cool down
      ],
      env: { TEST_TYPE: 'connection_scaling', CONNECTION_DURATION: '300' },
    },
    
    // High message frequency test with 300 connections
    high_frequency_messages: {
      executor: 'constant-vus',
      vus: 300,
      duration: '8m',
      startTime: '18m',
      env: { TEST_TYPE: 'high_frequency', CONNECTION_DURATION: '240' },
    },
    
    // Large message broadcast test with 200 connections
    large_message_broadcast: {
      executor: 'constant-vus',
      vus: 200,
      duration: '6m',
      startTime: '26m',
      env: { TEST_TYPE: 'large_messages', CONNECTION_DURATION: '180' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<20000'], // SSE connections can take longer to establish
    http_req_failed: ['rate<0.1'],
    sse_latency: ['p(95)<2000'],
    error_rate: ['rate<0.15'], // Higher tolerance for SSE at scale
    sse_connection_success: ['rate>0.85'],
    sse_messages_per_second: ['rate>0.1'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'connection_scaling';
  let connectionDuration = parseInt(__ENV.CONNECTION_DURATION || '300'); // seconds
  
  // Adjust connection duration based on current load
  if (testType === 'connection_scaling') {
    const currentVUs = __VU;
    if (currentVUs < 100) {
      connectionDuration = 300; // 5 minutes for low load
    } else if (currentVUs < 300) {
      connectionDuration = 240; // 4 minutes for medium load
    } else {
      connectionDuration = 180; // 3 minutes for high load
    }
  }
  
  if (testType === 'high_frequency') {
    connectionDuration = 240; // 4 minutes for frequency test
  }
  
  if (testType === 'large_messages') {
    connectionDuration = 180; // 3 minutes for large message test
  }
  
  return { testType, connectionDuration };
}

function parseSSEChunks(responseBody, startTime, testType) {
  let messageCount = 0;
  let totalLatency = 0;
  let totalBytes = 0;
  
  if (!responseBody) return { messageCount, totalLatency, totalBytes };
  
  // Split by SSE event boundaries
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
    
    if (eventData && eventData !== "Connected to stock data stream") {
      totalBytes += eventData.length;
      messageCount++;
      
      try {
        const data = JSON.parse(eventData);
        
        if (data.serverTimestamp) {
          // Approximate receive time for each message in the stream
          const approximateReceiveTime = startTime + (messageCount * 200);
          const latency = approximateReceiveTime - data.serverTimestamp;
          
          if (latency > 0 && latency < 60000) {
            totalLatency += latency;
            sseLatency.add(latency);
          }
        }
      } catch (e) {
        // Some events might not be JSON
        if (!eventData.includes('ping') && !eventData.includes('heartbeat')) {
          console.warn(`VU ${__VU}: Failed to parse SSE event: ${eventData.substring(0, 50)}`);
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
  
  // SSE connection with realistic headers
  const params = {
    headers: {
      'Accept': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'User-Agent': `K6-SSE-User-${__VU}`,
    },
    timeout: `${connectionDuration + 30}s`,
  };
  
  const url = `http://host.docker.internal:8080/api/stock/sse?userId=${__VU}&testType=${testType}`;
  
  // Track bytes sent
  const requestSize = url.length + JSON.stringify(params.headers).length + 300;
  bytesSent.add(requestSize);
  
  console.log(`VU ${__VU}: Starting SSE connection (${testType}) for ${connectionDuration}s...`);
  
  // Make SSE connection
  const response = http.get(url, params);
  
  const connectionEndTime = Date.now();
  const totalConnectionTime = connectionEndTime - connectionStartTime;
  connectionDuration.add(totalConnectionTime);
  activeConnections.add(-1);
  
  // Process response
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'content-type is event-stream': (r) => 
      r.headers['Content-Type'] && r.headers['Content-Type'].includes('text/event-stream'),
    'connection lasted reasonable time': (r) => totalConnectionTime >= (connectionDuration * 600), // 60% tolerance
    'received streaming data': (r) => r.body && r.body.length > 100,
    'no connection errors': (r) => !r.error,
  });
  
  if (!isSuccess) {
    errorRate.add(1);
    connectionSuccess.add(0);
    console.error(`VU ${__VU}: SSE connection failed - Status: ${response.status}, Duration: ${totalConnectionTime}ms, Error: ${response.error || 'None'}`);
  } else {
    errorRate.add(0);
    connectionSuccess.add(1);
    
    // Parse SSE events and calculate metrics
    const { messageCount, totalLatency, totalBytes } = parseSSEChunks(response.body, connectionStartTime, testType);
    
    console.log(`VU ${__VU}: Received ${messageCount} SSE messages, ${totalBytes} bytes in ${totalConnectionTime}ms`);
    
    messagesReceived.add(messageCount);
    
    // Calculate messages per second
    if (totalConnectionTime > 0) {
      const messagesPerSec = (messageCount * 1000) / totalConnectionTime;
      messagesPerSecond.add(messagesPerSec);
    }
    
    // Log performance for high connection counts
    if (__VU > 400 && messageCount > 0) {
      const avgLatency = totalLatency / messageCount;
      console.log(`VU ${__VU} (${testType}): ${messageCount} messages, avg latency: ${avgLatency.toFixed(2)}ms`);
    }
  }
  
  // Adaptive pause based on connection success and current load
  let sleepTime = 2;
  
  // Under very high load, add jitter to prevent reconnection storms
  if (__VU > 400) {
    sleepTime += Math.random() * 2; // 0-2s additional delay
  }
  
  // If connection failed, wait longer before retry
  if (!isSuccess) {
    sleepTime += 5;
  }
  
  sleep(sleepTime);
}

export function handleSummary(data) {
  const summary = {
    ...data,
    sse_load_test_analysis: {
      peak_concurrent_connections: 500,
      total_connections: data.metrics.http_reqs?.count || 0,
      connection_success_rate: data.metrics.sse_connection_success?.rate || 0,
      avg_connection_duration: data.metrics.sse_connection_duration?.avg || 0,
      total_messages_received: data.metrics.sse_messages_received?.count || 0,
      avg_latency: data.metrics.sse_latency?.avg || 0,
      p95_latency: data.metrics.sse_latency?.p95 || 0,
      p99_latency: data.metrics.sse_latency?.p99 || 0,
      messages_per_second_avg: data.metrics.sse_messages_per_second?.rate || 0,
      total_bytes_received: data.metrics.bytes_received?.count || 0,
      avg_message_size: data.metrics.message_overhead?.avg || 0,
      error_rate: data.metrics.error_rate?.rate || 0,
      peak_active_connections: data.metrics.active_sse_connections?.max || 0,
    }
  };
  
  return {
    'k6-scripts/results/sse_500users_summary.json': JSON.stringify(summary, null, 2),
  };
}