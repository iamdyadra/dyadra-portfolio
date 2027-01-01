// Dijalankan setelah vite build:
// 1. menulis isi halaman ke dist/index.html, supaya terbaca mesin pencari dan tampil tanpa JavaScript
// 2. membuat pratinjau.html, satu file utuh yang bisa dibuka dengan klik dua kali
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const akar = join(import.meta.dirname, '..');
const { isi, situs } = await import(join(akar, '.ssr/server.js'));
const aman = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const alamat = situs.alamat.replace(/\/$/, '');

const kepala = [
  `<title>${aman(situs.judul)}</title>`,
  `<meta name="description" content="${aman(situs.deskripsi)}" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:locale" content="id_ID" />`,
  `<meta property="og:title" content="${aman(situs.judul)}" />`,
  `<meta property="og:description" content="${aman(situs.deskripsi)}" />`,
  ...(alamat
    ? [
        `<link rel="canonical" href="${aman(alamat)}/" />`,
        `<meta property="og:url" content="${aman(alamat)}/" />`,
        `<meta property="og:image" content="${aman(alamat)}/pratinjau-tautan.png" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ]
    : []),
].join('\n    ');

const berkas = join(akar, 'dist/index.html');
let html = readFileSync(berkas, 'utf8');
// Gambar dari hasil SSR memakai alamat absolut; samakan dengan base './'.
const badan = isi().replace(/(src|href)="\/assets\//g, '$1="./assets/');
html = html.replace('<!--kepala-->', () => kepala).replace('<!--isi-->', () => badan);
writeFileSync(berkas, html);

const jenis = { woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png' };
const dataUri = (p) => `data:${jenis[p.split('.').pop()]};base64,${readFileSync(join(akar, 'dist', p)).toString('base64')}`;
let satu = html
  .replace(/<link rel="(modulepreload|preload)"[^>]*>/g, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>/, '')
  .replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, p) => {
    const css = readFileSync(join(akar, 'dist', p), 'utf8');
    return `<style>${css.replace(/url\(["']?\.\/([^"')]+)["']?\)/g, (_, f) => `url(${dataUri(`assets/${f}`)})`)}</style>`;
  });
let js = '';
satu = satu.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/, (_, p) => {
  js = readFileSync(join(akar, 'dist', p), 'utf8');
  return '';
});
// Alamat gambar di dalam skrip juga diganti, supaya sama dengan isi halaman.
for (const [, nama] of new Set([...satu.matchAll(/src="\.\/assets\/([^"]+\.jpg)"/g)])) {
  const uri = dataUri(`assets/${nama}`);
  const pola = nama.replace(/[.]/g, '\\.');
  js = js.replace(new RegExp(`(["'\`])(?:\\./|/)?(?:assets/)?${pola}\\1`, 'g'), (_, k) => `${k}${uri}${k}`);
  satu = satu.replaceAll(`src="./assets/${nama}"`, () => `src="${uri}"`);
}
js = js.replace(/<\/script/g, '<\\/script');
satu = satu
  .replace('href="./favicon.png"', () => `href="${dataUri('favicon.png')}"`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync(join(akar, 'pratinjau.html'), satu);
console.log('dist/index.html dan pratinjau.html siap');
