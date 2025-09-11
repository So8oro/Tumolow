import ws from 'k6/ws';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

// Custom metrics
const wsLatency = new Trend('websocket_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');
const activeConnections = new Gauge('active_websocket_connections');
const messagesReceived = new Counter('websocket_messages_received');
const connectionDuration = new Trend('websocket_connection_duration');
const messagesSent = new Counter('websocket_messages_sent');
const messagesPerSecond = new Rate('websocket_messages_per_second');
const connectionSuccess = new Rate('websocket_connection_success');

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
    ws_connecting: ['p(95)<2000'],
    ws_session_duration: ['p(95)<190000'],
    websocket_latency: ['p(95)<1000'],
    error_rate: ['rate<0.05'],
    websocket_connection_success: ['rate>0.95'],
    websocket_messages_per_second: ['rate>0.1'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  let connectionDuration = parseInt(__ENV.CONNECTION_DURATION || '180'); // seconds
  let messageFrequency = 5000; // default 5s interval for ping messages
  let executionCount = 10;
  
  // Adjust parameters based on test type
  if (testType === 'message_frequency') {
    connectionDuration = 120; // 2 minutes for frequency test
    // Vary message frequency during the test
    const elapsed = (__ITER * 1000) % (120 * 1000);
    if (elapsed < 30 * 1000) messageFrequency = 5000;       // 5s
    else if (elapsed < 60 * 1000) messageFrequency = 2000;  // 2s
    else if (elapsed < 90 * 1000) messageFrequency = 1000;  // 1s
    else messageFrequency = 500;                            // 0.5s
  }
  
  if (testType === 'message_size') {
    // Vary execution count to simulate different message sizes
    const elapsed = (__ITER * 1000) % (180 * 1000);
    if (elapsed < 60 * 1000) {
      executionCount = 10; // small messages
    } else if (elapsed < 120 * 1000) {
      executionCount = 50; // medium messages
    } else {
      executionCount = 100; // large messages
    }
  }
  
  return { testType, connectionDuration, messageFrequency, executionCount };
}

export default function () {
  const { testType, connectionDuration, messageFrequency, executionCount } = getTestParameters();
  
  const connectionStartTime = Date.now();
  activeConnections.add(1);
  
  const url = 'ws://host.docker.internal:8080/ws/stock';
  const params = { 
    tags: { 
      test_type: testType, 
      user_id: __VU,
      execution_count: executionCount.toString()
    } 
  };
  
  let totalBytesReceived = 0;
  let totalBytesSent = 0;
  let messageCount = 0;
  let errorCount = 0;
  let connectionEstablished = false;
  let messageTimestamps = []; // Track individual message latencies
  
  console.log(`VU ${__VU}: Starting WebSocket connection for ${connectionDuration}s (${testType})...`);
  
  const response = ws.connect(url, params, function (socket) {
    // Connection opened
    socket.on('open', () => {
      connectionEstablished = true;
      connectionSuccess.add(1);
      console.log(`VU ${__VU}: WebSocket connection established`);
      
      // Subscribe to stock data with size preference based on test type
      const subscribeMessage = JSON.stringify({
        action: 'subscribe',
        symbol: 'AAPL',
        includeOrderBook: true,
        includeBasicInfo: true,
        executionCount: executionCount,
        testType: testType,
        clientTimestamp: Date.now()
      });
      
      socket.send(subscribeMessage);
      totalBytesSent += subscribeMessage.length;
      bytesSent.add(subscribeMessage.length);
      messagesSent.add(1);
    });

    // Handle incoming messages
    socket.on('message', (message) => {
      const receiveTime = Date.now();
      messageCount++;
      messagesReceived.add(1);
      
      // Track bytes received
      const messageSize = message.length;
      totalBytesReceived += messageSize;
      bytesReceived.add(messageSize);
      messageOverhead.add(messageSize);
      
      try {
        const data = JSON.parse(message);
        
        // Calculate latency using server timestamp
        if (data.serverTimestamp) {
          const latency = receiveTime - data.serverTimestamp;
          if (latency > 0 && latency < 60000) { // reasonable latency range
            wsLatency.add(latency);
            messageTimestamps.push({ timestamp: receiveTime, latency: latency });
          }
        }
        
        // Validate message structure
        const isValidMessage = check(data, {
          'has valid structure': (d) => d && (d.executions || d.orderbook || d.basicInfo || d.type),
          'has timestamp': (d) => d && (d.serverTimestamp !== undefined || d.timestamp !== undefined),
        });
        
        if (!isValidMessage) {
          errorCount++;
        }
      } catch (e) {
        console.error(`VU ${__VU}: Failed to parse WebSocket message:`, e);
        errorCount++;
      }
    });

    socket.on('error', (e) => {
      console.error(`VU ${__VU}: WebSocket error:`, e);
      errorCount++;
    });

    socket.on('close', () => {
      console.log(`VU ${__VU}: WebSocket connection closed`);
    });

    // Send periodic ping/heartbeat messages for frequency testing
    let pingInterval;
    if (testType === 'message_frequency' && messageFrequency < 5000) {
      console.log(`VU ${__VU}: Starting ping interval every ${messageFrequency}ms`);
      
      pingInterval = setInterval(() => {
        if (socket.readyState === 1) { // WebSocket.OPEN
          const pingMessage = JSON.stringify({
            action: 'ping',
            clientTimestamp: Date.now(),
            testType: testType,
            interval: messageFrequency
          });
          socket.send(pingMessage);
          totalBytesSent += pingMessage.length;
          bytesSent.add(pingMessage.length);
          messagesSent.add(1);
        }
      }, messageFrequency);
    }

    // Keep connection alive for specified duration
    sleep(connectionDuration);
    
    // Cleanup
    if (pingInterval) {
      clearInterval(pingInterval);
    }
    
    // Send unsubscribe message before closing
    if (socket.readyState === 1) {
      const unsubscribeMessage = JSON.stringify({
        action: 'unsubscribe',
        symbol: 'AAPL',
        clientTimestamp: Date.now(),
        testType: testType
      });
      socket.send(unsubscribeMessage);
      totalBytesSent += unsubscribeMessage.length;
      bytesSent.add(unsubscribeMessage.length);
      messagesSent.add(1);
    }
    
    socket.close();
  });
  
  const connectionEndTime = Date.now();
  const totalConnectionTime = connectionEndTime - connectionStartTime;
  connectionDuration.add(totalConnectionTime);
  activeConnections.add(-1);
  
  // Calculate messages per second
  if (totalConnectionTime > 0) {
    const messagesPerSec = (messageCount * 1000) / totalConnectionTime;
    messagesPerSecond.add(messagesPerSec);
  }
  
  // Calculate error rate
  if (!connectionEstablished) {
    connectionSuccess.add(0);
    errorCount++;
  }
  
  const totalOperations = messageCount + (errorCount > 0 ? errorCount : 0);
  if (totalOperations > 0) {
    errorRate.add(errorCount / totalOperations);
  } else {
    errorRate.add(errorCount > 0 ? 1 : 0);
  }

  const isSuccess = check(response, {
    'WebSocket connection established': (r) => r && r.status === 101,
    'received messages': () => messageCount > 0,
    'connection duration acceptable': () => totalConnectionTime >= (connectionDuration * 800), // 80% tolerance
    'low error rate': () => errorCount < Math.max(1, messageCount * 0.05),
    'reasonable throughput': () => messageCount > (connectionDuration / 10), // At least 1 message per 10 seconds
  });
  
  if (!isSuccess) {
    errorRate.add(1);
  } else {
    errorRate.add(0);
  }
  
  // Add test metadata to metrics
  wsLatency.add(totalConnectionTime, {
    test_type: testType,
    connection_duration: connectionDuration.toString(),
    user_count: __VU.toString(),
    messages_received: messageCount.toString(),
    messages_sent: Math.floor(totalBytesSent / 100).toString(), // Approximate message count
    execution_count: executionCount.toString(),
  });
  
  console.log(`VU ${__VU} completed: ${messageCount} messages received, ${Math.floor(totalBytesSent/100)} messages sent, ${totalBytesReceived} bytes received, ${totalBytesSent} bytes sent, ${errorCount} errors`);
}

export function handleSummary(data) {
  const summary = {
    ...data,
    websocket_analysis: {
      avg_connection_duration: data.metrics.websocket_connection_duration?.avg || 0,
      total_messages_received: data.metrics.websocket_messages_received?.count || 0,
      total_messages_sent: data.metrics.websocket_messages_sent?.count || 0,
      avg_latency: data.metrics.websocket_latency?.avg || 0,
      p95_latency: data.metrics.websocket_latency?.p95 || 0,
      p99_latency: data.metrics.websocket_latency?.p99 || 0,
      messages_per_second: data.metrics.websocket_messages_per_second?.rate || 0,
      connection_success_rate: data.metrics.websocket_connection_success?.rate || 0,
      total_bytes_received: data.metrics.bytes_received?.count || 0,
      total_bytes_sent: data.metrics.bytes_sent?.count || 0,
      error_rate: data.metrics.error_rate?.rate || 0,
    }
  };
  
  return {
    'k6-scripts/results/websocket_summary.json': JSON.stringify(summary, null, 2),
  };
}