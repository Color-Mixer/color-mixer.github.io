import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const bundle = await rolldown({ input: fileURLToPath(new URL('./panel.ts', import.meta.url)) });
try {
  const { output } = await bundle.generate({ format: 'iife', minify: true });
  const script = output.find((entry) => entry.type === 'chunk')?.code;
  if (!script) throw new Error('Figma panel bundle is empty');
  const template = await readFile(new URL('./panel.html', import.meta.url), 'utf8');
  await writeFile(
    new URL('./ui.html', import.meta.url),
    template.replace('<!-- COLOR_MIXER_SCRIPT -->', () =>
      `<script>${script.replace(/<\/script/gi, '<\\/script')}</script>`),
  );
} finally {
  await bundle.close();
}
