import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const diagramsDir = join(root, 'docs', 'diagrams');
const imagesDir = join(root, 'docs', 'images');
mkdirSync(imagesDir, { recursive: true });

const chromePath =
  process.env.PUPPETEER_EXECUTABLE_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const puppeteerConfig = join(tmpdir(), 'weatherhub-puppeteer.json');
writeFileSync(
  puppeteerConfig,
  JSON.stringify({ args: ['--no-sandbox'], executablePath: chromePath }),
);

const files = readdirSync(diagramsDir).filter((file) => file.endsWith('.mmd'));
for (const file of files) {
  const input = join(diagramsDir, file);
  const output = join(imagesDir, `${basename(file, '.mmd')}.png`);
  console.log(`Rendering ${file} -> docs/images/${basename(output)}`);
  execFileSync(
    'npx',
    [
      '-y',
      '@mermaid-js/mermaid-cli',
      '-i',
      input,
      '-o',
      output,
      '-b',
      'white',
      '-s',
      '2',
      '-p',
      puppeteerConfig,
    ],
    { stdio: 'inherit' },
  );
}
console.log(`Rendered ${files.length} diagrams into docs/images.`);
