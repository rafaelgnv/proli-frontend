import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O proxy evita CORS em desenvolvimento: tudo que o front chamar em /api
// é redirecionado para o backend Spring Boot rodando na porta 8080.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
