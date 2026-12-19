import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 开发（dev）和预览（preview）都把 /api 代理到本地 Mock 服务，前端代码里只写相对路径
export default defineConfig({
  // 用 BrowserRouter，base 必须是根路径
  base: '/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
  build: {
    outDir: 'dist',
  },
});
