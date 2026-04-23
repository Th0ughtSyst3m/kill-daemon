import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'src/renderer-react',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  build: {
    // ⬇️ Put renderer build in a dedicated folder, NOT electron-builder's output
    outDir: '../../build/renderer',
    emptyOutDir: true
  },
  base: './',
  assetsInclude: ['**/*.mov']
});
