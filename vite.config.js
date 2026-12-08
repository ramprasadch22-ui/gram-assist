import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { handleAiRequest } from './server/index.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'gramassist-ai-backend',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url.startsWith('/api/')) {
            handleAiRequest(req, res, next);
          } else {
            next();
          }
        });
      }
    }
  ]
});
