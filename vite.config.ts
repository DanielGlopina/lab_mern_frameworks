import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    build: { outDir: 'dist/client' },
    server: { proxy: { '/api': 'http://localhost:' + (env.PORT || '3000') } },
  };
});
