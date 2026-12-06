import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Writes a fresh build id into dist/sw.js, so every release has its own cache name and installed
 * customer apps see a new service worker ("Update available"). SP_BUILD_ID overrides it (used by tests).
 */
function serviceWorkerBuildId() {
  let outDir = 'dist';
  return {
    name: 'sevapoint-sw-build-id',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    closeBundle() {
      const file = path.join(outDir, 'sw.js');
      if (!fs.existsSync(file)) return;
      const id = process.env.SP_BUILD_ID || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const source = fs.readFileSync(file, 'utf8');
      if (!source.includes("'__BUILD_ID__'")) throw new Error('sw.js: build id placeholder not found');
      fs.writeFileSync(file, source.replace("'__BUILD_ID__'", JSON.stringify(id)));
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerBuildId()],
});
