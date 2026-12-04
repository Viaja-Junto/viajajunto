import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import MotionProvider from '@/animations/MotionProvider';
import App from '@/App';
import { clearCacheOnSignOut } from '@/services/auth/session';
import { queryClient } from '@/services/queryClient';
import '@/index.css';

clearCacheOnSignOut(queryClient);

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento #root não encontrado no index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <MotionProvider>
        <App />
      </MotionProvider>
    </QueryClientProvider>
  </StrictMode>
);
