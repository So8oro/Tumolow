import '@/app/styles/App.css';
import { BrowserRouter as Router } from 'react-router-dom';
import AppRouter from '@/app/routes/AppRouter';
import { QueryProvider } from '@/app/providers/QueryProvider';
import MeBootstrap from '@/app/bootstrap/MeBootstrap';
import ChatBootstrap from '@/app/bootstrap/ChatBootstrap';
import ExecutionNotificationBootstrap from '@/app/bootstrap/ExecutionNotificationBootstrap';
import { Toaster } from 'sonner';
import GlobalErrorBoundary from '@/shared/ui/GlobalErrorBoundary';

function App() {
  return (
    <GlobalErrorBoundary>
      <QueryProvider>
        <Router>
          <Toaster
            position="top-right"
            richColors
            closeButton
            expand
            style={{ zIndex: 9999, top: '50px' }}
          />
          <MeBootstrap />
          <ChatBootstrap />
          <ExecutionNotificationBootstrap />
          <AppRouter />
        </Router>
      </QueryProvider>
    </GlobalErrorBoundary>
  );
}

export default App;
