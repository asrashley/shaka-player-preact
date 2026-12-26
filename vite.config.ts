import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const require = createRequire(import.meta.url);

export default defineConfig({
  build: {
    target: 'es2022',
    sourcemap: true,
    lib: {
      entry: fileURLToPath(new URL('./src/index.tsx', import.meta.url)),
      formats: ['es', 'cjs'],
      fileName: format => format === 'es' ? 'index.js' : 'cjs.cjs'
    },
    rolldownOptions: {
      external: id => /^(@?preact|shaka-player)(\/|$)/.test(id)
    }
  },
  plugins: [{
    name: 'copy-shaka-controls',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'controls.css',
        source: readFileSync(require.resolve('shaka-player/dist/controls.css'))
      });
    }
  }],
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.tsx']
  }
});
