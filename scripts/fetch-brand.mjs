import { mkdir, writeFile } from 'node:fs/promises';

const source = 'https://raw.githubusercontent.com/madebyspook/brand/main/src/tokens.css';
const destination = new URL('../.generated/brand.css', import.meta.url);

const response = await fetch(source, { signal: AbortSignal.timeout(15_000) });
if (!response.ok) throw new Error(`HTTP ${response.status}`);

const tokens = await response.text();
if (!/^\s*--brand-color-electric:/m.test(tokens)) throw new Error('Brand CSS is missing namespaced tokens');

await mkdir(new URL('.', destination), { recursive: true });
await writeFile(destination, tokens);

console.log('Fetched Made by Spook Brand tokens');