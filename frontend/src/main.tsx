import { createRoot } from 'react-dom/client';
import '@/index.css';
import App from '@/app/App';

if (process.env.NODE_ENV === 'development' || process.env.API_MOCK === 'true') {
  const { worker } = await import('./mocks/browser');
  await worker.start({
    serviceWorker: { url: '/mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
  });
  console.log('MSW started successfully');
}

createRoot(document.getElementById('root')!).render(<App />);
