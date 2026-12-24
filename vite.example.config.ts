import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('./example', import.meta.url)),
  build: {
    outDir: fileURLToPath(new URL('./dist-example', import.meta.url)),
    emptyOutDir: true
  }
});
