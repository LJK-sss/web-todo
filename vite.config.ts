import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 用 BrowserRouter，base 必须是根路径；写成 './' 的话 /todos 下会去 /todos/assets 找资源
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
});
