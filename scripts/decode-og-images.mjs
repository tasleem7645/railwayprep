// Writes public/og/*.jpg from base64 data. The JPGs are stored encoded
// because the GitHub connector snapshot push only carries UTF-8 text;
// decoding at build time keeps preview/live deploys identical.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'og-images-data.json'), 'utf8'));
const outDir = path.join(root, 'public', 'og');
fs.mkdirSync(outDir, { recursive: true });
for (const [name, b64] of Object.entries(data)) {
  fs.writeFileSync(path.join(outDir, name), Buffer.from(b64, 'base64'));
}
console.log(`OG images: wrote ${Object.keys(data).length} files to public/og/`);
