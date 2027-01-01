import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: { 'import.meta.env.VITE_BUILD_YEAR': JSON.stringify(new Date().getUTCFullYear()) },
  base: '/v3/',
  // Assets are imported directly from the original site and bundled for /v3/.
  publicDir: false,
  build: { outDir: 'dist', copyPublicDir: false },
});
