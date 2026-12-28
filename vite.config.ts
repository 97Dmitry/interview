import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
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
