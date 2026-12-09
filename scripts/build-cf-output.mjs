import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, '.cloudflare', 'output', 'v0');
const WORKER_DIR = path.join(OUT, 'workers', 'default');
const BUNDLE_DIR = path.join(WORKER_DIR, 'bundle');
const ASSETS_DIR = path.join(WORKER_DIR, 'assets');

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(BUNDLE_DIR, { recursive: true });
fs.mkdirSync(ASSETS_DIR, { recursive: true });

// 1. Root config.json
fs.writeFileSync(
  path.join(OUT, 'config.json'),
  JSON.stringify({ buildContext: { isPreview: false } }, null, 2)
);

// 2. Worker config.json
fs.writeFileSync(
  path.join(WORKER_DIR, 'worker.config.json'),
  JSON.stringify({
    name: 'baireni-land-pooling',
    compatibilityDate: '2026-12-09',
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: 'none',
      runWorkerFirst: ['/api/*', '/uploads/d1/*', '/Documents/Baireni*']
    },
    env: {
      DB: {
        type: 'd1',
        name: 'baireni-db',
        id: '69af4b24-a652-4990-8a78-15613292828f'
      }
    },
    manifest: {
      type: 'complete',
      mainModule: 'worker.js',
      modules: {
        'worker.js': { type: 'esm' }
      }
    }
  }, null, 2)
);

// 3. Copy worker bundle & small static assets
fs.copyFileSync(path.join(ROOT, 'cf', 'worker.js'), path.join(BUNDLE_DIR, 'worker.js'));
copyDir(path.join(ROOT, 'cf', 'assets'), ASSETS_DIR);

console.log('Built .cloudflare/output/v0 successfully.');
