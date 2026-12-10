// Writes public/ brand binaries from base64 data. Binaries are stored encoded
// because the GitHub connector snapshot push only carries UTF-8 text;
// decoding at build time keeps preview/live deploys identical.
// Regenerate with: python3 scripts/generate-brand-assets.py
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'brand-assets-data.json'), 'utf8'));
for (const [rel, b64] of Object.entries(data)) {
  const out = path.join(root, 'public', rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
}
console.log(`Brand assets: wrote ${Object.keys(data).length} files to public/`);
