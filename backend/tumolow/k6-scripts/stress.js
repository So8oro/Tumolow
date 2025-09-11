import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Gauge, Counter, Rate } from 'k6/metrics';

// 사용자 정의 지표 정의
const pollingLatency = new Trend('polling_latency');
const activeUsers = new Gauge('active_users');
const totalPollingRequests = new Counter('total_polling_requests');
const requestSuccessRate = new Rate('request_success_rate');

export const options = {
  // 테스트 시나리오: 1분간 가상 사용자(VU) 100명까지 늘리기
  scenarios: {
    polling_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },
        { duration: '30s', target: 100 },
      ],
      gracefulStop: '10s',
    },
  },
  // 테스트 성공/실패 기준 정의
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.05'],
    'polling_latency': ['p(95)<350'],
    'request_success_rate': ['rate>0.99'],
  },
};

export default function () {
  // 현재 VU 수를 Gauge 지표에 추가
  activeUsers.add(__VU);
  // 총 요청 횟수 1 증가
  totalPollingRequests.add(1);

  const response = http.get('http://host.docker.internal:8080/api/stock/polling');

  // Trend 지표에 응답 시간 값 추가
  pollingLatency.add(response.timings.duration);
  // Rate 지표에 성공 여부(true/false)에 따라 비율 기록
  requestSuccessRate.add(response.status === 200);

  check(response, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(1);
}