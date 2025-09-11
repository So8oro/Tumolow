import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate } from 'k6/metrics';

// Custom metrics
const longPollingLatency = new Trend('long_polling_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');
const connectionDuration = new Trend('connection_duration');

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
      env: { TEST_TYPE: 'user_scaling', MESSAGE_SIZE: 'small', TIMEOUT: '30000' },
    },
    // Message frequency test
    message_frequency_test: {
      executor: 'constant-vus',
      vus: 50,
      duration: '8m',
      startTime: '8m',
      env: { TEST_TYPE: 'message_frequency', MESSAGE_SIZE: 'small' },
    },
    // Message size test  
    message_size_test: {
      executor: 'constant-vus',
      vus: 50,
      duration: '12m',
      startTime: '16m',
      env: { TEST_TYPE: 'message_size', TIMEOUT: '30000' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<35000'], // Account for long polling timeout
    http_req_failed: ['rate<0.05'],
    long_polling_latency: ['p(95)<2000'],
    error_rate: ['rate<0.05'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  let timeout = parseInt(__ENV.TIMEOUT || '30000');
  let executionCount = 10;
  
  // Adjust parameters based on test type
  if (testType === 'message_frequency') {
    const elapsed = new Date().getTime() - __VU;
    if (elapsed < 2 * 60 * 1000) timeout = 30000;      // 30s
    else if (elapsed < 4 * 60 * 1000) timeout = 15000; // 15s
    else if (elapsed < 6 * 60 * 1000) timeout = 10000; // 10s
    else timeout = 5000;                                // 5s
  }
  
  if (testType === 'message_size') {
    const elapsed = new Date().getTime() - __VU;
    if (elapsed < 4 * 60 * 1000) {
      executionCount = 10; // small
    } else if (elapsed < 8 * 60 * 1000) {
      executionCount = 50; // medium
    } else {
      executionCount = 100; // large
    }
  }
  
  return { testType, timeout, executionCount };
}

export default function () {
  const { testType, timeout, executionCount } = getTestParameters();
  
  const requestStartTime = Date.now();
  const url = `http://host.docker.internal:8080/api/stock/longpolling?executionCount=${executionCount}&timeoutMs=${timeout}&includeOrderBook=true&includeBasicInfo=true`;
  
  // Track bytes sent (approximate)
  const requestSize = url.length + 200;
  bytesSent.add(requestSize);
  
  const response = http.get(url, {
    timeout: `${timeout + 5000}ms`, // Add buffer to K6 timeout
  });
  
  const connectionEndTime = Date.now();
  const totalConnectionTime = connectionEndTime - requestStartTime;
  connectionDuration.add(totalConnectionTime);
  
  // Track bytes received
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time reasonable': (r) => r.timings.duration < (timeout + 10000),
    'has serverTimestamp': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.serverTimestamp !== undefined;
      } catch {
        return false;
      }
    },
  });
  
  if (!isSuccess) {
    errorRate.add(1);
  } else {
    errorRate.add(0);
    
    // Calculate long polling latency using server timestamp
    try {
      const data = JSON.parse(response.body);
      const clientReceiveTime = Date.now();
      const serverTimestamp = data.serverTimestamp;
      const latency = clientReceiveTime - serverTimestamp;
      longPollingLatency.add(latency);
    } catch (e) {
      console.error('Failed to parse response for latency calculation:', e);
    }
  }
  
  // Add test metadata to metrics
  longPollingLatency.add(response.timings.duration, {
    test_type: testType,
    timeout: timeout.toString(),
    user_count: __VU.toString(),
    execution_count: executionCount.toString(),
  });
  
  // Minimal sleep since long polling naturally provides delays
  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'k6-scripts/results/long_polling_summary.json': JSON.stringify(data, null, 2),
  };
}