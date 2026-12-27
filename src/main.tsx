import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createQueryClient } from '@/api/queryClient';
import { configureRealtime } from '@/realtime/echo';
import { routes } from '@/router';
import '@/styles/app.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Element #root is not found');
}

configureRealtime(import.meta.env.VITE_REVERB_APP_KEY, window.location);

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={createBrowserRouter(routes)} />
    </QueryClientProvider>
  </StrictMode>,
);
