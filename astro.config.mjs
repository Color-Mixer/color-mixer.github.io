// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';
import { buildPenpot } from './penpot-plugin/build.mjs';

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.SITE_BASE || '/',
  integrations: [react(), {
    name: 'color-mixer-penpot',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!process.env.SITE_URL) return;
        const base = (process.env.SITE_BASE || '').replace(/\/$/, '');
        await buildPenpot({
          directory: fileURLToPath(new URL('./penpot/', dir)),
          publicUrl: new URL(`${base}/penpot/`, process.env.SITE_URL),
        });
      },
    },
  }],
});
