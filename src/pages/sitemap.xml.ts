import {locales} from '../i18n';
export const prerender=true;
export function GET({site}:{site?:URL}){if (!site) return new Response(null, { status: 404 });const paths=['/',...locales.filter(x=>x!=='en').map(x=>`/${x}/`),'/privacy/','/terms/','/mixer/',...locales.filter(x=>x!=='en').flatMap(x=>[`/${x}/mixer/`,`/${x}/privacy/`,`/${x}/terms/`])];const urls=paths.map(path=>`<url><loc>${new URL(sitePath(path),site)}</loc><changefreq>${path.includes('privacy')||path.includes('terms')?'monthly':'weekly'}</changefreq></url>`).join('');return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,{headers:{'Content-Type':'application/xml'}});}
import { sitePath } from '../site-path';
