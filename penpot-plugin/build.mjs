import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

export async function buildPenpot({ directory, publicUrl }) {
  const panel = new URL('../figma-plugin/', import.meta.url);
  const bundle = await rolldown({ input: fileURLToPath(new URL('panel.ts', panel)) });
  try {
    const { output } = await bundle.generate({ format: 'iife', minify: true });
    const script = output.find((entry) => entry.type === 'chunk')?.code;
    if (!script) throw new Error('Penpot panel bundle is empty');
    const [template, plugin] = await Promise.all([
      readFile(new URL('panel.html', panel), 'utf8'),
      readFile(new URL('plugin.js', import.meta.url), 'utf8'),
    ]);
    const html = template.replace('<html lang="en">', '<html lang="en" data-host="penpot">')
      .replace('<!-- COLOR_MIXER_SCRIPT -->', () =>
        `<script>${script.replace(/<\/script/gi, '<\\/script')}</script>`);
    await mkdir(directory, { recursive: true });
    await Promise.all([
      writeFile(join(directory, 'index.html'), html),
      writeFile(join(directory, 'plugin.js'), `const PANEL_URL = ${JSON.stringify(new URL('index.html', publicUrl).href)};\n${plugin}`),
      copyFile(new URL('manifest.json', import.meta.url), join(directory, 'manifest.json')),
      copyFile(new URL('../public/icon-192.png', import.meta.url), join(directory, 'icon.png')),
    ]);
  } finally {
    await bundle.close();
  }
}
