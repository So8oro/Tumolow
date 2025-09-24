import { createRoot } from 'react-dom/client';
import '@/index.css';
import App from '@/app/App';

// Mock 서버 시작
if (process.env.API_MOCK === 'true') {
  const { worker } = await import('./mocks/browser');
  await worker.start({
    serviceWorker: { url: '/mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
  });
  console.log('MSW started successfully');
}

createRoot(document.getElementById('root')!).render(<App />);
