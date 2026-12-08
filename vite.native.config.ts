import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const location = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  root: location('./native-ui'),
  publicDir: location('./public'),
  plugins: [react()],
  build: {
    outDir: location('./dist-native'),
    emptyOutDir: true,
    target: ['chrome105', 'safari16.4'],
  },
});
