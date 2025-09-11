import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 1,
  duration: '30s',
};

export default function () {
  const url = 'http://host.docker.internal:8080/api/stock/polling?executionCount=5';
  
  const response = http.get(url);
  
  console.log('Response status:', response.status);
  console.log('Response headers:', JSON.stringify(response.headers));
  console.log('Response body sample:', response.body ? response.body.substring(0, 200) + '...' : 'No body');
  
  if (response.body) {
    try {
      const data = JSON.parse(response.body);
      console.log('Has serverTimestamp:', data.serverTimestamp !== undefined);
      console.log('Timestamp value:', data.serverTimestamp);
      console.log('Response keys:', Object.keys(data));
    } catch (e) {
      console.log('Failed to parse JSON:', e.message);
    }
  }
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    'has body': (r) => r.body && r.body.length > 0,
    'is valid JSON': (r) => {
      try {
        JSON.parse(r.body);
        return true;
      } catch {
        return false;
      }
    },
  });
  
  sleep(2);
}