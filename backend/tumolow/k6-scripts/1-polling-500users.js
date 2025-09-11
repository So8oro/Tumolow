import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate } from 'k6/metrics';

// Custom metrics
const pollingLatency = new Trend('polling_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');
const messagesReceived = new Counter('messages_received');

export const options = {
  scenarios: {
    // Gradual scaling to 500 concurrent users
    scaling_to_500_users: {
      executor: 'ramping-vus',
      startVUs: 10,
      stages: [
        { duration: '2m', target: 50 },   // Warm up
        { duration: '3m', target: 150 },  // Light load
        { duration: '3m', target: 300 },  // Medium load  
        { duration: '5m', target: 500 },  // Peak load
        { duration: '5m', target: 500 },  // Sustained peak
        { duration: '2m', target: 0 },    // Cool down
      ],
      env: { TEST_TYPE: 'user_scaling', POLL_INTERVAL: '1000' },
    },
    
    // High frequency polling test with 300 users
    high_frequency_test: {
      executor: 'constant-vus',
      vus: 300,
      duration: '5m',
      startTime: '20m',
      env: { TEST_TYPE: 'high_frequency', POLL_INTERVAL: '500' },
    },
    
    // Large message test with 200 users
    large_message_test: {
      executor: 'constant-vus', 
      vus: 200,
      duration: '5m',
      startTime: '25m',
      env: { TEST_TYPE: 'large_messages', POLL_INTERVAL: '1000' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<3000'],
    http_req_failed: ['rate<0.05'],
    polling_latency: ['p(95)<2000'],
    error_rate: ['rate<0.1'], // 10% error tolerance at high load
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  let pollInterval = parseInt(__ENV.POLL_INTERVAL || '1000');
  let executionCount = 10; // Default small message
  
  // Simulate different load patterns
  if (testType === 'high_frequency') {
    // Fast polling every 0.5 seconds
    pollInterval = 500;
    executionCount = 5; // Smaller messages for higher frequency
  }
  
  if (testType === 'large_messages') {
    // Large messages with normal polling
    pollInterval = 1000;
    executionCount = 100; // Large message payload
  }
  
  // For user_scaling, vary message size based on current user count
  if (testType === 'user_scaling') {
    const currentVUs = __VU;
    if (currentVUs < 100) {
      executionCount = 5;   // Small messages for low load
      pollInterval = 1000;
    } else if (currentVUs < 300) {
      executionCount = 15;  // Medium messages for medium load
      pollInterval = 1200;  // Slightly slower polling under load
    } else {
      executionCount = 25;  // Larger messages for high load simulation
      pollInterval = 1500;  // Slower polling under heavy load
    }
  }
  
  return { testType, pollInterval, executionCount };
}

export default function () {
  const { testType, pollInterval, executionCount } = getTestParameters();
  
  const requestStartTime = Date.now();
  
  // Simulate realistic polling endpoint with broadcast assumption
  // All connected users receive the same message data
  const url = `http://host.docker.internal:8080/api/stock/polling?executionCount=${executionCount}&includeOrderBook=true&includeBasicInfo=true&userId=${__VU}`;
  
  // Track bytes sent (approximate)
  const requestSize = url.length + 300; // headers + cookies approximation
  bytesSent.add(requestSize);
  
  const response = http.get(url, {
    timeout: '10s',
    headers: {
      'User-Agent': `K6-LoadTest-User-${__VU}`,
      'Accept': 'application/json',
    }
  });
  
  // Track bytes received (simulating broadcast - all users get same data)
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time acceptable': (r) => r.timings.duration < 5000,
    'has valid JSON': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data !== null;
      } catch {
        return false;
      }
    },
    'has timestamp': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.timestamp !== undefined;
      } catch {
        return false;
      }
    },
  });
  
  if (!isSuccess) {
    errorRate.add(1);
    console.error(`VU ${__VU}: Request failed - Status: ${response.status}, Duration: ${response.timings.duration}ms`);
  } else {
    errorRate.add(0);
    messagesReceived.add(1);
    
    // Calculate polling latency using server timestamp
    try {
      const data = JSON.parse(response.body);
      const clientReceiveTime = Date.now();
      const serverTimestamp = data.timestamp;
      const latency = clientReceiveTime - serverTimestamp;
      
      if (latency > 0 && latency < 30000) { // Reasonable latency range
        pollingLatency.add(latency);
      }
      
      // Log performance for high user counts
      if (__VU > 400 && __ITER % 10 === 0) {
        console.log(`VU ${__VU} (${testType}): Latency ${latency}ms, Response size: ${responseSize} bytes`);
      }
      
    } catch (e) {
      console.error(`VU ${__VU}: Failed to parse response for latency calculation:`, e.message);
    }
  }
  
  // Adaptive sleep based on current load and response time
  let sleepTime = pollInterval / 1000;
  
  // Under high load (>400 users), add some jitter to prevent thundering herd
  if (__VU > 400) {
    const jitter = Math.random() * 0.5; // 0-0.5s random delay
    sleepTime += jitter;
  }
  
  // If response was slow, wait a bit longer
  if (response && response.timings.duration > 2000) {
    sleepTime += 0.5;
  }
  
  sleep(sleepTime);
}

export function handleSummary(data) {
  const summary = {
    ...data,
    load_test_analysis: {
      peak_concurrent_users: 500,
      total_requests: data.metrics.http_reqs?.count || 0,
      avg_latency: data.metrics.polling_latency?.avg || 0,
      p95_latency: data.metrics.polling_latency?.p95 || 0,
      p99_latency: data.metrics.polling_latency?.p99 || 0,
      error_rate: data.metrics.error_rate?.rate || 0,
      avg_response_time: data.metrics.http_req_duration?.avg || 0,
      total_bytes_transferred: data.metrics.bytes_received?.count || 0,
      avg_message_size: data.metrics.message_overhead?.avg || 0,
      requests_per_second: data.metrics.http_reqs?.rate || 0,
      messages_received: data.metrics.messages_received?.count || 0,
    }
  };
  
  return {
    'k6-scripts/results/polling_500users_summary.json': JSON.stringify(summary, null, 2),
  };
}