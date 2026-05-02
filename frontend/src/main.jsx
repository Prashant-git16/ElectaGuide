import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import App from './App';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:          5 * 60 * 1000, // 5 min
      gcTime:             10 * 60 * 1000, // 10 min (was cacheTime)
      retry:              1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "'Source Sans 3', system-ui, sans-serif",
              fontSize:   '14px',
              fontWeight: '500',
              borderRadius: '10px',
              padding: '12px 16px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            },
            success: {
              style: { background: '#2D6A4F', color: '#fff' },
              iconTheme: { primary: '#fff', secondary: '#2D6A4F' },
            },
            error: {
              style: { background: '#E76F51', color: '#fff' },
              iconTheme: { primary: '#fff', secondary: '#E76F51' },
            },
            loading: {
              style: { background: '#0A2342', color: '#fff' },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
