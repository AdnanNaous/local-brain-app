/** Build-time only. Downloads licensed Google Fonts for self-hosted, lazy CSS loading.
 * Run: node scripts/build-font-assets.mjs
 * Repeat builds use fonts/manifest.json URLs and hashes; --refresh queries current releases.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assetRoot = resolve(root, 'public/fonts');
const names = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Nunito',
  'Raleway', 'Ubuntu', 'Merriweather', 'Playfair Display', 'Lora', 'PT Serif',
  'Libre Baskerville', 'Crimson Text', 'EB Garamond', 'Cormorant Garamond',
  'Bitter', 'Spectral', 'Alegreya', 'Vollkorn', 'Noto Serif', 'Noto Sans',
  'Source Sans 3', 'Source Serif 4', 'Work Sans', 'DM Sans', 'Manrope',
  'Rubik', 'Karla', 'Mulish', 'Quicksand', 'Comfortaa', 'Josefin Sans',
  'Barlow', 'Barlow Condensed', 'Oswald', 'Bebas Neue', 'Anton',
  'Archivo', 'Archivo Narrow', 'Fjalla One', 'Titillium Web', 'Exo 2',
  'Rajdhani', 'Space Grotesk', 'Sora', 'Outfit', 'Urbanist', 'Lexend',
  'Plus Jakarta Sans', 'Figtree', 'Red Hat Display', 'Red Hat Text',
  'Public Sans', 'IBM Plex Sans', 'IBM Plex Serif', 'IBM Plex Mono',
  'Roboto Mono', 'Source Code Pro', 'JetBrains Mono', 'Fira Code',
  'Fira Sans', 'Inconsolata', 'Space Mono', 'Cousine', 'Dancing Script',
  'Pacifico', 'Caveat', 'Kalam', 'Patrick Hand', 'Shadows Into Light',
  'Indie Flower', 'Permanent Marker', 'Satisfy', 'Sacramento',
  'Great Vibes', 'Amatic SC',
  'Cairo', 'Tajawal', 'Amiri', 'Noto Naskh Arabic', 'Noto Sans Arabic',
  'IBM Plex Sans Arabic', 'Almarai', 'Changa', 'El Messiri', 'Lateef',
  'Scheherazade New', 'Markazi Text',
];
if (names.length !== 90 || new Set(names).size !== 90) throw new Error('Expected exactly 90 distinct families');
const fontId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const refresh = process.argv.includes('--refresh');
await mkdir(assetRoot, { recursive: true });
let previous;
try { previous = JSON.parse(await readFile(resolve(assetRoot, 'manifest.json'), 'utf8')); } catch {}
async function request(url, type = 'text') {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, { headers: { 'User-Agent': ua }, signal: AbortSignal.timeout(30000) });
    if (response.ok) return type === 'bytes' ? Buffer.from(await response.arrayBuffer()) : response.text();
    if (response.status === 404) return null;
    if (attempt === 2) throw new Error(`${response.status}: ${url}`);
    await new Promise((done) => setTimeout(done, 1000 * (attempt + 1)));
  }
}
async function savedAsset(file, url, expectedHash) {
  const path = resolve(assetRoot, file);
  let bytes;
  try { bytes = await readFile(path); } catch {}
  if (!bytes || (expectedHash && hash(bytes) !== expectedHash)) {
    bytes = await request(url, 'bytes');
    if (!bytes) throw new Error(`Missing asset ${url}`);
    if (expectedHash && hash(bytes) !== expectedHash) throw new Error(`Asset changed unexpectedly: ${file}`);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }
  return { file, url, bytes: bytes.length, sha256: hash(bytes) };
}
async function acquire(name) {
  const id = fontId(name);
  const pinned = !refresh && previous?.families?.find((font) => font.id === id);
  if (pinned) {
    for (const file of pinned.files) await savedAsset(file.file, file.url, file.sha256);
    await savedAsset(pinned.license.file, pinned.license.url, pinned.license.sha256);
    return pinned;
  }
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}&display=swap`;
  const css = await request(cssUrl);
  if (!css) throw new Error(`No CSS for ${name}`);
  const blocks = [...css.matchAll(/(?:\/\*\s*([^*]+?)\s*\*\/\s*)?(@font-face\s*\{[^}]+\})/g)]
    .filter((match) => !match[1] || ['latin', 'latin-ext', 'arabic'].includes(match[1].trim()));
  if (!blocks.length) throw new Error(`No supported font faces for ${name}`);
  const files = [];
  const localCss = [];
  for (const [index, block] of blocks.entries()) {
    const subset = block[1]?.trim() || 'all';
    const url = block[2].match(/url\(([^)]+)\)/)?.[1];
    if (!url || !url.startsWith('https://fonts.gstatic.com/')) throw new Error(`Unexpected source for ${name}`);
    const extension = new URL(url).pathname.split('.').pop();
    const file = `${id}/${subset}-${index}.${extension}`;
    const asset = await savedAsset(file, url);
    const signature = (await readFile(resolve(assetRoot, file))).subarray(0, 4).toString('ascii');
    if (extension === 'woff2' && signature !== 'wOF2') throw new Error(`Invalid WOFF2: ${file}`);
    files.push(asset);
    localCss.push(`/* ${name}: ${subset} */\n${block[2].replace(url, `/fonts/${file}`)}`);
  }
  const repoName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  let license;
  for (const [directory, licenseName] of [['ofl', 'OFL.txt'], ['apache', 'LICENSE.txt'], ['ufl', 'UFL.txt']]) {
    const url = `https://raw.githubusercontent.com/google/fonts/main/${directory}/${repoName}/${licenseName}`;
    const content = await request(url);
    if (!content) continue;
    const file = `${id}/${licenseName}`;
    const bytes = Buffer.from(content);
    await writeFile(resolve(assetRoot, file), bytes);
    license = { file, url, bytes: bytes.length, sha256: hash(bytes) };
    break;
  }
  if (!license) throw new Error(`License not found: ${name}`);
  console.log(`${name}: ${files.length} font subset(s), licensed`);
  return { id, name, family: name, files, license, css: localCss.join('\n\n') };
}
const families = [];
let next = 0;
await Promise.all(Array.from({ length: 5 }, async () => {
  while (next < names.length) {
    const index = next++;
    families[index] = await acquire(names[index]);
  }
}));
const cssHeader = '/* Self-hosted Google Fonts. Licensing and source attribution: /fonts/README.md\n * Only the selected families and Unicode subsets are downloaded by the browser.\n * Regular faces support browser-synthesized bold and italic. */\n\n';
await writeFile(resolve(root, 'public/fonts.css'), cssHeader + families.map((font) => font.css).join('\n\n') + '\n');
const registry = families.map(({ id, name, family }) => ({ id, name, family }));
await writeFile(resolve(root, 'app/fonts.ts'), `// Generated by scripts/build-font-assets.mjs. Real self-hosted families from Google Fonts.\nexport const fonts: { id: string; name: string; family: string }[] = ${JSON.stringify(registry, null, 2)};\n\nexport function fontFamily(id?: string): string {\n  const selected = fonts.find((font) => font.id === id);\n  return selected ? '\\"' + selected.family + '\\", system-ui, sans-serif' : 'system-ui, sans-serif';\n}\n`);
await writeFile(resolve(assetRoot, 'manifest.json'), JSON.stringify({ source: 'https://github.com/google/fonts', families }, null, 2) + '\n');
await writeFile(resolve(assetRoot, 'README.md'), `# Local Brain font assets\n\n90 distinct families, self-hosted from official Google Fonts delivery.\nRegular (400) faces are included; browsers may synthesize bold and italic.\nLatin and Latin Extended subsets are included, plus Arabic subsets where available.\n\nThe application never needs to contact Google to render these files. CSS loads only the families and Unicode subsets actually used.\n\nBuild: \`node scripts/build-font-assets.mjs\`. Existing manifests pin source URLs and SHA-256 hashes; \`--refresh\` updates upstream releases.\n\nSources: [Google Fonts](https://github.com/google/fonts), [Google Fonts CSS API](https://developers.google.com/fonts/docs/css2).\nThe corresponding license text is preserved in each family directory. Full asset provenance and hashes are in \`manifest.json\`.\n\n| Family | Local license | Upstream license |\n| --- | --- | --- |\n${families.map((font) => `| ${font.name} | [${font.license.file}](${font.license.file}) | [Source](${font.license.url}) |`).join('\n')}\n`);
const files = families.flatMap((font) => font.files);
console.log(JSON.stringify({ families: families.length, files: files.length, fontBytes: files.reduce((sum, file) => sum + file.bytes, 0), arabicFamilies: families.filter((font) => font.files.some((file) => file.file.includes('/arabic-'))).length }));
