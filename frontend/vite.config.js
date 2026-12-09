import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        configure: function (proxy) {
          proxy.on('proxyReq', function (proxyReq) {
            proxyReq.removeHeader('origin');
          });
        },
      },
    },
  },
});
