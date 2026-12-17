import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El panel se sirve en /admin/ (FastAPI lo monta ahí)
export default defineConfig({ base: '/admin/', plugins: [react()], server: { port: 5174 } });
