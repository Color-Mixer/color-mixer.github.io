import sharp from 'sharp';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const svg = join(root, 'public', 'icon.svg');
const densities = { mdpi:48, hdpi:72, xhdpi:96, xxhdpi:144, xxxhdpi:192 };
for (const [density,size] of Object.entries(densities)) {
  const dir = join(root,'android','app','src','main','res',`mipmap-${density}`);
  await sharp(svg).resize(size,size).png().toFile(join(dir,'ic_launcher.png'));
  await sharp(svg).resize(size,size).png().toFile(join(dir,'ic_launcher_round.png'));
  await sharp(svg).resize(size,size).png().toFile(join(dir,'ic_launcher_foreground.png'));
}
const splashes = { mdpi:[320,480], hdpi:[480,800], xhdpi:[720,1280], xxhdpi:[960,1600], xxxhdpi:[1280,1920] };
for (const [density,[width,height]] of Object.entries(splashes)) {
  const icon=await sharp(svg).resize(Math.round(width*.34),Math.round(width*.34)).png().toBuffer();
  const base=join(root,'android','app','src','main','res');
  await sharp({create:{width,height,channels:4,background:'#f3f0e8'}}).composite([{input:icon,gravity:'centre'}]).png().toFile(join(base,`drawable-port-${density}`,'splash.png'));
  await sharp({create:{width:height,height:width,channels:4,background:'#f3f0e8'}}).composite([{input:icon,gravity:'centre'}]).png().toFile(join(base,`drawable-land-${density}`,'splash.png'));
}
await sharp(svg).resize(512,512).png().toFile(join(root,'public','icon-512.png'));
await sharp(svg).resize(192,192).png().toFile(join(root,'public','icon-192.png'));
await sharp(join(root,'public','og-image.svg')).png().toFile(join(root,'public','og-image.png'));
