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
    // Quick user scaling test (3 minutes)
    user_scaling_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 50 },
        { duration: '1m', target: 100 },
        { duration: '30s', target: 0 },
      ],
      env: { TEST_TYPE: 'user_scaling', MESSAGE_SIZE: 'small', POLL_INTERVAL: '1000' },
    },
    // Quick frequency test (2 minutes)
    message_frequency_test: {
      executor: 'constant-vus',
      vus: 30,
      duration: '2m',
      startTime: '3m',
      env: { TEST_TYPE: 'message_frequency', MESSAGE_SIZE: 'small' },
    },
    // Quick size test (2 minutes)
    message_size_test: {
      executor: 'constant-vus',
      vus: 30,
      duration: '2m',
      startTime: '5m',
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
    const elapsed = (__ITER * 5000) % (120 * 1000); // 2 minutes cycle
    if (elapsed < 30 * 1000) pollInterval = 1000;        // 1s
    else if (elapsed < 60 * 1000) pollInterval = 500;     // 0.5s
    else if (elapsed < 90 * 1000) pollInterval = 200;     // 0.2s
    else pollInterval = 100;                              // 0.1s
  }
  
  if (testType === 'message_size') {
    const elapsed = (__ITER * 3000) % (120 * 1000); // 2 minutes cycle
    if (elapsed < 40 * 1000) {
      executionCount = 5;  // small
    } else if (elapsed < 80 * 1000) {
      executionCount = 25; // medium
    } else {
      executionCount = 50; // large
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
  
  sleep(pollInterval / 1000);
}

export function handleSummary(data) {
  return {
    'k6-scripts/results/polling_quick_summary.json': JSON.stringify(data, null, 2),
  };
}