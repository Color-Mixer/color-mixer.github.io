export const prerender=true;
export function GET({ site }: { site?: URL }) {
  const sitemap = site ? `Sitemap: ${new URL(sitePath('sitemap.xml'), site)}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n${sitemap}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
import { sitePath } from '../site-path';
