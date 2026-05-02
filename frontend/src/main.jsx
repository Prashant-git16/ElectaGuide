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
            className: '!bg-navy-500 !text-white !border !border-gold-500 !rounded-xl !shadow-card',
            duration: 4000,
            success: {
              iconTheme: { primary: '#C9A84C', secondary: '#0A2342' },
            },
            error: {
              iconTheme: { primary: '#E76F51', secondary: '#0A2342' },
            },
            loading: {
              iconTheme: { primary: '#C9A84C', secondary: '#0A2342' },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
