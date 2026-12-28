import react from '@vitejs/plugin-react';
import { defineConfig, runnerImport } from 'vite';

export default defineConfig({
  base: process.env.PAGES_BASE_PATH ?? '/',
  plugins: [
    react(),
    {
      name: 'static-topic-pages',
      apply: 'build',
      enforce: 'post',
      async generateBundle(_, bundle) {
        // GitHub Pages has no SPA rewrites. Give known topics a real HTTP 200
        // response, and let the router render its recovery link on actual 404s.
        const shell = bundle['index.html'];
        if (shell?.type !== 'asset') throw new Error('Missing built index.html');
        // Load the catalog with the app's TypeScript resolution, outside the
        // config loader (Node's native loader requires explicit extensions).
        const { module: catalog } = await runnerImport<{ topicIds: readonly string[] }>(
          './src/entities/question/index.static.ts',
        );
        for (const id of catalog.topicIds) {
          this.emitFile({ type: 'asset', fileName: `${id}/index.html`, source: shell.source });
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: shell.source });
      },
    },
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Keep lesson factories with the data they initialise. Leaving them in
            // the entry chunk creates a cycle that can break production startup.
            {
              name: 'lessons',
              test: /[\\/]entities[\\/]question[\\/]content[\\/]/,
              maxSize: 300_000,
            },
            {
              name: 'exercises',
              test: /[\\/]knowledge-base[\\/]model[\\/]quiz[\\/](?!quiz\.ts$)/,
              maxSize: 300_000,
            },
            {
              name: 'react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
});
