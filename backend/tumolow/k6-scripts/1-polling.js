import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate } from 'k6/metrics';

// Custom metrics
const pollingLatency = new Trend('polling_latency');
const messageOverhead = new Trend('message_overhead');
const bytesReceived = new Counter('bytes_received');
const bytesSent = new Counter('bytes_sent');
const errorRate = new Rate('error_rate');

export const options = {
  scenarios: {
    // User scaling test
    user_scaling_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '1m', target: 10 },   // 10 users
        { duration: '2m', target: 50 },   // 50 users
        { duration: '2m', target: 100 },  // 100 users
        { duration: '2m', target: 200 },  // 200 users
        { duration: '1m', target: 0 },    // ramp down
      ],
      env: { TEST_TYPE: 'user_scaling', MESSAGE_SIZE: 'small', POLL_INTERVAL: '1000' },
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
      env: { TEST_TYPE: 'message_size', POLL_INTERVAL: '1000' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
    polling_latency: ['p(95)<1500'],
    error_rate: ['rate<0.05'],
  },
};

function getTestParameters() {
  const testType = __ENV.TEST_TYPE || 'user_scaling';
  const messageSize = __ENV.MESSAGE_SIZE || 'small';
  let pollInterval = parseInt(__ENV.POLL_INTERVAL || '1000');
  let executionCount = 10;
  
  // Adjust parameters based on test type
  if (testType === 'message_frequency') {
    const elapsed = new Date().getTime() - __VU;
    if (elapsed < 2 * 60 * 1000) pollInterval = 1000;        // 1s
    else if (elapsed < 4 * 60 * 1000) pollInterval = 500;     // 0.5s
    else if (elapsed < 6 * 60 * 1000) pollInterval = 200;     // 0.2s
    else pollInterval = 100;                                   // 0.1s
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
  
  return { testType, messageSize, pollInterval, executionCount };
}

export default function () {
  const { testType, messageSize, pollInterval, executionCount } = getTestParameters();
  
  const requestStartTime = Date.now();
  const url = `http://host.docker.internal:8080/api/stock/polling?executionCount=${executionCount}&includeOrderBook=true&includeBasicInfo=true`;
  
  // Track bytes sent (approximate)
  const requestSize = url.length + 200; // headers approximation
  bytesSent.add(requestSize);
  
  const response = http.get(url);
  
  // Track bytes received
  const responseSize = response.body ? response.body.length : 0;
  bytesReceived.add(responseSize);
  messageOverhead.add(responseSize);
  
  const isSuccess = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 2000ms': (r) => r.timings.duration < 2000,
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
    
    // Calculate polling latency using server timestamp
    try {
      const data = JSON.parse(response.body);
      const clientReceiveTime = Date.now();
      const serverTimestamp = data.serverTimestamp;
      const latency = clientReceiveTime - serverTimestamp;
      pollingLatency.add(latency);
    } catch (e) {
      console.error('Failed to parse response for latency calculation:', e);
    }
  }
  
  // Add test metadata to metrics
  pollingLatency.add(response.timings.duration, {
    test_type: testType,
    message_size: messageSize,
    poll_interval: pollInterval.toString(),
    user_count: __VU.toString(),
  });
  
  sleep(pollInterval / 1000);
}

export function handleSummary(data) {
  return {
    'k6-scripts/results/polling_summary.json': JSON.stringify(data, null, 2),
  };
}