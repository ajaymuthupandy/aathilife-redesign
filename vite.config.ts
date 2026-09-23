import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
// @ts-expect-error — plain ESM module shared with the Vercel function
import { liveProduct } from './api/_shopify.js';

/** Dev-only mirror of the /api/product Vercel function. */
function liveApi(): Plugin {
  const handler = async (req: { url?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b: string) => void }) => {
    const handle = new URL(req.url || '', 'http://x').searchParams.get('handle') || '';
    const { status, body } = await liveProduct(handle);
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  return {
    name: 'aathi-live-api',
    configureServer(server) {
      server.middlewares.use('/api/product', handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/product', handler);
    },
  };
}

export default defineConfig({
  plugins: [react(), liveApi()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], gsap: ['gsap', 'gsap/ScrollTrigger'] },
      },
    },
  },
});
