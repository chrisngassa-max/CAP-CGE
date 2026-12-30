import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Prototype local : écoute uniquement sur localhost.
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
});
