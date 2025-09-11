import http from 'k6/http';
import ws from 'k6/ws';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

// Common metrics for all protocols
const messageLatency = new Trend('message_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');
const activeConnections = new Gauge('active_connections');
const messagesReceived = new Counter('messages_received');
const throughput = new Rate('throughput_rps');

// Protocol-specific metrics
const pollingLatency = new Trend('polling_latency');
const longPollingLatency = new Trend('long_polling_latency');
const sseLatency = new Trend('sse_latency');
const websocketLatency = new Trend('websocket_latency');

// Real-time specific metrics
const connectionDuration = new Trend('connection_duration');
const messagesPerSecond = new Rate('messages_per_second');
const connectionSuccess = new Rate('connection_success');

export const options = {
  scenarios: {
    // === USER SCALING TESTS (Sequential) ===
    polling_user_scaling: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 25 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      env: { PROTOCOL: 'polling', TEST_TYPE: 'user_scaling' },
    },
    longpolling_user_scaling: {
      executor: 'ramping-vus',
      startVUs: 1,
      startTime: '3m',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 25 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      env: { PROTOCOL: 'longpolling', TEST_TYPE: 'user_scaling' },
    },
    sse_user_scaling: {
      executor: 'ramping-vus',
      startVUs: 1,
      startTime: '6m',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 25 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      env: { PROTOCOL: 'sse', TEST_TYPE: 'user_scaling' },
    },
    websocket_user_scaling: {
      executor: 'ramping-vus',
      startVUs: 1,
      startTime: '9m',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 25 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      env: { PROTOCOL: 'websocket', TEST_TYPE: 'user_scaling' },
    },

    // === MESSAGE FREQUENCY TESTS (Sequential) ===
    polling_frequency: {
      executor: 'constant-vus',
      vus: 30,
      duration: '4m',
      startTime: '12m',
      env: { PROTOCOL: 'polling', TEST_TYPE: 'message_frequency' },
    },
    longpolling_frequency: {
      executor: 'constant-vus',
      vus: 30,
      duration: '4m',
      startTime: '16m',
      env: { PROTOCOL: 'longpolling', TEST_TYPE: 'message_frequency' },
    },
    sse_frequency: {
      executor: 'constant-vus',
      vus: 30,
      duration: '4m',
      startTime: '20m',
      env: { PROTOCOL: 'sse', TEST_TYPE: 'message_frequency' },
    },
    websocket_frequency: {
      executor: 'constant-vus',
      vus: 30,
      duration: '4m',
      startTime: '24m',
      env: { PROTOCOL: 'websocket', TEST_TYPE: 'message_frequency' },
    },

    // === MESSAGE SIZE TESTS (Sequential) ===
    polling_message_size: {
      executor: 'constant-vus',
      vus: 20,
      duration: '6m',
      startTime: '28m',
      env: { PROTOCOL: 'polling', TEST_TYPE: 'message_size' },
    },
    longpolling_message_size: {
      executor: 'constant-vus',
      vus: 20,
      duration: '6m',
      startTime: '34m',
      env: { PROTOCOL: 'longpolling', TEST_TYPE: 'message_size' },
    },
    sse_message_size: {
      executor: 'constant-vus',
      vus: 20,
      duration: '6m',
      startTime: '40m',
      env: { PROTOCOL: 'sse', TEST_TYPE: 'message_size' },
    },
    websocket_message_size: {
      executor: 'constant-vus',
      vus: 20,
      duration: '6m',
      startTime: '46m',
      env: { PROTOCOL: 'websocket', TEST_TYPE: 'message_size' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<5000'],
    http_req_failed: ['rate<0.05'],
    message_latency: ['p(95)<2000'],
    error_rate: ['rate<0.05'],
    throughput_rps: ['rate>0.1'],
    connection_success: ['rate>0.9'],
  },
};

function getTestParameters() {
  const protocol = __ENV.PROTOCOL || 'polling';
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  
  let executionCount = 10;
  let pollInterval = 1000;
  let timeout = 30000;
  let connectionDuration = 90; // Reduced for comprehensive test
  
  // Adjust based on test type and iteration
  if (testType === 'message_frequency') {
    // Simulate varying frequency over time
    const iteration_mod = __ITER % 4;
    switch(iteration_mod) {
      case 0: pollInterval = 1000; timeout = 30000; connectionDuration = 60; break;
      case 1: pollInterval = 500; timeout = 15000; connectionDuration = 40; break;
      case 2: pollInterval = 200; timeout = 10000; connectionDuration = 30; break;
      case 3: pollInterval = 100; timeout = 5000; connectionDuration = 20; break;
    }
  }
  
  if (testType === 'message_size') {
    // Simulate varying message sizes
    const iteration_mod = __ITER % 3;
    switch(iteration_mod) {
      case 0: executionCount = 5; break;   // small
      case 1: executionCount = 25; break;  // medium
      case 2: executionCount = 50; break;  // large
    }
  }
  
  return { protocol, testType, executionCount, pollInterval, timeout, connectionDuration };
}

// Enhanced polling test with better error handling
function runPollingTest(params) {
  const url = `http://host.docker.internal:8080/api/stock/polling?executionCount=${params.executionCount}&includeOrderBook=true&includeBasicInfo=true`;
  
  bytesSent.add(url.length + 200);
  const response = http.get(url, { timeout: '10s' });
  
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time reasonable': (r) => r.timings.duration < 5000,
    'has serverTimestamp': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.serverTimestamp !== undefined;
      } catch {
        return false;
      }
    },
  });
  
  if (isSuccess) {
    try {
      const data = JSON.parse(response.body);
      const latency = Date.now() - data.serverTimestamp;
      if (latency > 0 && latency < 10000) {
        pollingLatency.add(latency);
        messageLatency.add(latency);
        messagesReceived.add(1);
        throughput.add(1);
      }
    } catch (e) {
      errorRate.add(1);
    }
  } else {
    errorRate.add(1);
  }
  
  sleep(params.pollInterval / 1000);
}

// Enhanced long polling test
function runLongPollingTest(params) {
  const url = `http://host.docker.internal:8080/api/stock/longpolling?executionCount=${params.executionCount}&timeoutMs=${params.timeout}&includeOrderBook=true&includeBasicInfo=true`;
  
  bytesSent.add(url.length + 200);
  const response = http.get(url, { timeout: `${params.timeout + 5000}ms` });
  
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time within timeout': (r) => r.timings.duration <= (params.timeout + 1000),
    'has serverTimestamp': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.serverTimestamp !== undefined;
      } catch {
        return false;
      }
    },
  });
  
  if (isSuccess) {
    try {
      const data = JSON.parse(response.body);
      const latency = Date.now() - data.serverTimestamp;
      if (latency > 0 && latency < 60000) {
        longPollingLatency.add(latency);
        messageLatency.add(latency);
        messagesReceived.add(1);
        throughput.add(1);
      }
    } catch (e) {
      errorRate.add(1);
    }
  } else {
    errorRate.add(1);
  }
  
  sleep(0.5);
}

// Enhanced SSE test with real streaming
function runSSETest(params) {
  activeConnections.add(1);
  const startTime = Date.now();
  
  const sseParams = {
    headers: {
      'Accept': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
    timeout: `${params.connectionDuration + 10}s`,
  };
  
  const url = 'http://host.docker.internal:8080/api/stock/sse';
  bytesSent.add(url.length + 300);
  
  console.log(`VU ${__VU}: Starting SSE connection (${params.testType})`);
  
  const response = http.get(url, sseParams);
  activeConnections.add(-1);
  
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const totalTime = Date.now() - startTime;
  connectionDuration.add(totalTime);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'content-type is event-stream': (r) => 
      r.headers['Content-Type'] && r.headers['Content-Type'].includes('text/event-stream'),
    'received streaming data': (r) => r.body && r.body.length > 50,
    'connection lasted reasonable time': (r) => totalTime >= (params.connectionDuration * 500), // 50% tolerance
  });
  
  if (isSuccess && response.body) {
    // Parse SSE events
    const events = response.body.split('\n\n').filter(event => event.trim());
    let messageCount = 0;
    
    for (const event of events) {
      if (event.includes('data:')) {
        try {
          const dataLine = event.split('\n').find(line => line.startsWith('data:'));
          if (dataLine) {
            const jsonData = dataLine.replace('data:', '').trim();
            const data = JSON.parse(jsonData);
            
            if (data.serverTimestamp) {
              const latency = Date.now() - data.serverTimestamp;
              if (latency > 0 && latency < 60000) {
                sseLatency.add(latency);
                messageLatency.add(latency);
                messageCount++;
              }
            }
          }
        } catch (e) {
          // Ignore parsing errors
        }
      }
    }
    
    messagesReceived.add(messageCount);
    if (totalTime > 0) {
      messagesPerSecond.add((messageCount * 1000) / totalTime);
      throughput.add(messageCount);
    }
    connectionSuccess.add(1);
  } else {
    errorRate.add(1);
    connectionSuccess.add(0);
  }
  
  sleep(2);
}

// Enhanced WebSocket test with real-time messaging
function runWebSocketTest(params) {
  activeConnections.add(1);
  const startTime = Date.now();
  
  const url = 'ws://host.docker.internal:8080/ws/stock';
  let messageCount = 0;
  let totalBytesReceived = 0;
  let totalBytesSent = 0;
  let connectionEstablished = false;
  
  console.log(`VU ${__VU}: Starting WebSocket connection (${params.testType})`);
  
  const response = ws.connect(url, {}, function (socket) {
    socket.on('open', () => {
      connectionEstablished = true;
      connectionSuccess.add(1);
      
      // Subscribe with test parameters
      const subscribeMessage = JSON.stringify({
        action: 'subscribe',
        symbol: 'AAPL',
        executionCount: params.executionCount,
        testType: params.testType,
        clientTimestamp: Date.now()
      });
      
      socket.send(subscribeMessage);
      totalBytesSent += subscribeMessage.length;
      bytesSent.add(subscribeMessage.length);
    });

    socket.on('message', (message) => {
      const receiveTime = Date.now();
      messageCount++;
      messagesReceived.add(1);
      
      const messageSize = message.length;
      totalBytesReceived += messageSize;
      bytesReceived.add(messageSize);
      messageOverhead.add(messageSize);
      
      try {
        const data = JSON.parse(message);
        if (data.serverTimestamp) {
          const latency = receiveTime - data.serverTimestamp;
          if (latency > 0 && latency < 60000) {
            websocketLatency.add(latency);
            messageLatency.add(latency);
            throughput.add(1);
          }
        }
      } catch (e) {
        errorRate.add(1);
      }
    });

    socket.on('error', (e) => {
      console.error(`VU ${__VU}: WebSocket error:`, e);
      errorRate.add(1);
    });

    // Send periodic pings for frequency test
    let pingInterval;
    if (params.testType === 'message_frequency' && params.pollInterval < 2000) {
      pingInterval = setInterval(() => {
        if (socket.readyState === 1) {
          const pingMessage = JSON.stringify({
            action: 'ping',
            clientTimestamp: Date.now(),
            testType: params.testType
          });
          socket.send(pingMessage);
          totalBytesSent += pingMessage.length;
          bytesSent.add(pingMessage.length);
        }
      }, params.pollInterval);
    }

    sleep(params.connectionDuration);
    
    if (pingInterval) {
      clearInterval(pingInterval);
    }
    
    // Unsubscribe
    if (socket.readyState === 1) {
      const unsubscribeMessage = JSON.stringify({
        action: 'unsubscribe',
        symbol: 'AAPL',
        clientTimestamp: Date.now()
      });
      socket.send(unsubscribeMessage);
      totalBytesSent += unsubscribeMessage.length;
      bytesSent.add(unsubscribeMessage.length);
    }
    
    socket.close();
  });
  
  activeConnections.add(-1);
  const totalTime = Date.now() - startTime;
  connectionDuration.add(totalTime);
  
  if (!connectionEstablished) {
    connectionSuccess.add(0);
    errorRate.add(1);
  }
  
  // Calculate throughput
  if (totalTime > 0 && messageCount > 0) {
    messagesPerSecond.add((messageCount * 1000) / totalTime);
  }
  
  const isSuccess = check(response, {
    'connection established': (r) => r && r.status === 101,
    'received messages': () => messageCount > 0,
    'reasonable throughput': () => messageCount > (params.connectionDuration / 20),
  });
  
  if (!isSuccess) {
    errorRate.add(1);
  }
  
  console.log(`VU ${__VU}: WS completed: ${messageCount} messages, ${totalBytesReceived} bytes received`);
  
  sleep(1);
}

export default function () {
  const params = getTestParameters();
  
  // Add protocol tag to all metrics
  const protocolTags = { protocol: params.protocol, test_type: params.testType };
  
  console.log(`Running ${params.protocol} test - ${params.testType} - VU ${__VU} - Iteration ${__ITER}`);
  
  switch (params.protocol) {
    case 'polling':
      runPollingTest(params);
      break;
    case 'longpolling':
      runLongPollingTest(params);
      break;
    case 'sse':
      runSSETest(params);
      break;
    case 'websocket':
      runWebSocketTest(params);
      break;
    default:
      console.error('Unknown protocol:', params.protocol);
      errorRate.add(1);
      break;
  }
}

export function handleSummary(data) {
  // Enhanced summary with protocol comparison
  const summary = {
    ...data,
    comprehensive_analysis: {
      polling: {
        avg_latency: data.metrics.polling_latency?.avg || 0,
        p95_latency: data.metrics.polling_latency?.p95 || 0,
        total_messages: data.metrics.messages_received?.count || 0,
        error_rate: data.metrics.error_rate?.rate || 0,
      },
      long_polling: {
        avg_latency: data.metrics.long_polling_latency?.avg || 0,
        p95_latency: data.metrics.long_polling_latency?.p95 || 0,
        total_messages: data.metrics.messages_received?.count || 0,
        error_rate: data.metrics.error_rate?.rate || 0,
      },
      sse: {
        avg_latency: data.metrics.sse_latency?.avg || 0,
        p95_latency: data.metrics.sse_latency?.p95 || 0,
        connection_success: data.metrics.connection_success?.rate || 0,
        messages_per_second: data.metrics.messages_per_second?.rate || 0,
        total_messages: data.metrics.messages_received?.count || 0,
      },
      websocket: {
        avg_latency: data.metrics.websocket_latency?.avg || 0,
        p95_latency: data.metrics.websocket_latency?.p95 || 0,
        connection_success: data.metrics.connection_success?.rate || 0,
        messages_per_second: data.metrics.messages_per_second?.rate || 0,
        total_messages: data.metrics.messages_received?.count || 0,
      },
      overall: {
        total_bytes_received: data.metrics.bytes_received?.count || 0,
        total_bytes_sent: data.metrics.bytes_sent?.count || 0,
        avg_message_overhead: data.metrics.message_overhead?.avg || 0,
        overall_throughput: data.metrics.throughput_rps?.rate || 0,
        overall_error_rate: data.metrics.error_rate?.rate || 0,
      }
    }
  };
  
  return {
    'k6-scripts/results/comprehensive_test_summary.json': JSON.stringify(summary, null, 2),
  };
}