import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// GitHub Pages serves the app below the repository name, the Capacitor apps from the root
const base = process.env.BASE_PATH ?? '/';

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (['react', 'react-dom', 'react-router-dom'].some(pkg => id.includes(`/node_modules/${pkg}/`))) {
            return 'vendor';
          }
          if (['@reduxjs/toolkit', 'react-redux', 'redux'].some(pkg => id.includes(`/node_modules/${pkg}/`))) {
            return 'redux';
          }
          if (['@mui/material', '@emotion/react', '@emotion/styled', 'react-bootstrap', 'bootstrap'].some(pkg => id.includes(`/node_modules/${pkg}/`))) {
            return 'ui';
          }
          if (id.includes('/publicServiceCalculatorService/data/')) {
            return 'payTables';
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  define: {
    'process.env': {},
  },
});
