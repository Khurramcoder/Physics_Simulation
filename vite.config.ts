import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, existsSync } from 'fs';
import path from 'path';

const legacyAssetDirectories = [
  'assets/image_sequence',
  '3D_Stress_tensor',
  'Dynamics',
  'Electricity_&_Magnitisim',
  'Electronics',
  'Fluid',
  'FSc',
  'Heat and Thermodynamics',
  'Nuclear_Rector',
  'Quantum',
  'STR',
  'sound-waves,-beats-&-doppler-effect-laboratory',
];

function copyLegacyAssets() {
  return {
    name: 'copy-legacy-assets',
    closeBundle() {
      const outputDirectory = path.resolve(__dirname, 'dist');

      for (const directory of legacyAssetDirectories) {
        const source = path.resolve(__dirname, directory);
        if (!existsSync(source)) continue;

        cpSync(source, path.join(outputDirectory, directory), {
          recursive: true,
          filter: sourcePath => !sourcePath.split(path.sep).includes('node_modules'),
        });
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), copyLegacyAssets()],
  base: '/Physics_Simulation/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    middlewareMode: false,
    fs: {
      // Allow serving files from folders with Three.js dependencies
      strict: false,
    },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
    },
  },
});
