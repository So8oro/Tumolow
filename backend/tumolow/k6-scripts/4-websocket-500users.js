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
    // Gradual scaling to 500 concurrent WebSocket connections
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
    ws_connecting: ['p(95)<5000'],
    ws_session_duration: ['p(95)<310000'], // 5+ minute sessions
    websocket_latency: ['p(95)<2000'],
    error_rate: ['rate<0.1'],
    websocket_connection_success: ['rate>0.9'],
    websocket_messages_per_second: ['rate>0.1'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'connection_scaling';
  let connectionDuration = parseInt(__ENV.CONNECTION_DURATION || '300'); // seconds
  let messageFrequency = 3000; // default 3s interval for heartbeat
  let executionCount = 10;
  
  // Adjust parameters based on test type and current load
  if (testType === 'connection_scaling') {
    const currentVUs = __VU;
    if (currentVUs < 100) {
      connectionDuration = 300; // 5 minutes for low load
      messageFrequency = 2000;  // 2s heartbeat
      executionCount = 5;
    } else if (currentVUs < 300) {
      connectionDuration = 240; // 4 minutes for medium load
      messageFrequency = 3000;  // 3s heartbeat
      executionCount = 15;
    } else {
      connectionDuration = 180; // 3 minutes for high load
      messageFrequency = 5000;  // 5s heartbeat (reduce server load)
      executionCount = 25;
    }
  }
  
  if (testType === 'high_frequency') {
    connectionDuration = 240;
    messageFrequency = 1000; // 1s interval for high frequency test
    executionCount = 5;      // Smaller messages for high frequency
  }
  
  if (testType === 'large_messages') {
    connectionDuration = 180;
    messageFrequency = 4000; // 4s interval for large messages
    executionCount = 100;    // Large messages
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
  let messageTimestamps = [];
  
  console.log(`VU ${__VU}: Starting WebSocket connection (${testType}) for ${connectionDuration}s...`);
  
  const response = ws.connect(url, params, function (socket) {
    // Connection opened
    socket.on('open', () => {
      connectionEstablished = true;
      connectionSuccess.add(1);
      console.log(`VU ${__VU}: WebSocket connection established`);
      
      // Subscribe to stock data
      const subscribeMessage = JSON.stringify({
        action: 'subscribe',
        symbol: 'AAPL',
        userId: __VU,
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

    // Handle incoming messages (broadcast to all connected users)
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
        
        // Log sample messages for high load users
        if (__VU > 400 && messageCount % 20 === 0) {
          const latency = data.serverTimestamp ? receiveTime - data.serverTimestamp : 0;
          console.log(`VU ${__VU}: Message ${messageCount}, latency: ${latency}ms, size: ${messageSize} bytes`);
        }
        
      } catch (e) {
        console.error(`VU ${__VU}: Failed to parse WebSocket message:`, e.message);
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

    // Send periodic heartbeat/ping messages
    let pingInterval;
    if (messageFrequency < 4000) { // Only for high frequency tests
      console.log(`VU ${__VU}: Starting heartbeat interval every ${messageFrequency}ms`);
      
      pingInterval = setInterval(() => {
        if (socket.readyState === 1) { // WebSocket.OPEN
          const pingMessage = JSON.stringify({
            action: 'ping',
            userId: __VU,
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
        userId: __VU,
        clientTimestamp: Date.now(),
        testType: testType,
        reason: 'test_completed'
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
    'received broadcast messages': () => messageCount > 0,
    'connection duration acceptable': () => totalConnectionTime >= (connectionDuration * 800), // 80% tolerance
    'low error rate': () => errorCount < Math.max(1, messageCount * 0.1),
    'reasonable throughput': () => messageCount > (connectionDuration / 30), // At least 1 message per 30s
  });
  
  if (!isSuccess) {
    errorRate.add(1);
  } else {
    errorRate.add(0);
  }
  
  console.log(`VU ${__VU} completed (${testType}): ${messageCount} messages received, ${Math.floor(totalBytesSent/100)} messages sent, ${totalBytesReceived} bytes received, ${totalBytesSent} bytes sent, ${errorCount} errors`);
  
  // Adaptive pause based on connection success and current load
  let sleepTime = 1;
  
  // Under very high load, add jitter to prevent connection storms
  if (__VU > 400) {
    sleepTime += Math.random() * 3; // 0-3s additional delay
  }
  
  // If connection failed, wait longer before retry
  if (!isSuccess) {
    sleepTime += 10;
  }
  
  sleep(sleepTime);
}

export function handleSummary(data) {
  const summary = {
    ...data,
    websocket_load_test_analysis: {
      peak_concurrent_connections: 500,
      total_connections: data.metrics.http_reqs?.count || 0,
      connection_success_rate: data.metrics.websocket_connection_success?.rate || 0,
      avg_connection_duration: data.metrics.websocket_connection_duration?.avg || 0,
      total_messages_received: data.metrics.websocket_messages_received?.count || 0,
      total_messages_sent: data.metrics.websocket_messages_sent?.count || 0,
      avg_latency: data.metrics.websocket_latency?.avg || 0,
      p95_latency: data.metrics.websocket_latency?.p95 || 0,
      p99_latency: data.metrics.websocket_latency?.p99 || 0,
      messages_per_second_avg: data.metrics.websocket_messages_per_second?.rate || 0,
      total_bytes_received: data.metrics.bytes_received?.count || 0,
      total_bytes_sent: data.metrics.bytes_sent?.count || 0,
      avg_message_size: data.metrics.message_overhead?.avg || 0,
      error_rate: data.metrics.error_rate?.rate || 0,
      peak_active_connections: data.metrics.active_websocket_connections?.max || 0,
    }
  };
  
  return {
    'k6-scripts/results/websocket_500users_summary.json': JSON.stringify(summary, null, 2),
  };
}