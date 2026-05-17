import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api/auth': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/auth/, '/auth'),
      },
      '/auth/google': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/login': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/register': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/logout': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/refresh': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/me': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/request-password-reset': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/reset-password': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/verify-user': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/quick-check': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/monitors': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/history': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/stats': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
});
