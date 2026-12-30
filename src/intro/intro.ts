import { buatCursor } from './cursor';
import {
  buatAdegan, keadaanBawaan, keadaanCaret, keadaanCursor, keadaanNama, tepiBiru, tirai, WAKTU, type BlokNama,
} from './linimasa';

export type Mode = 'penuh' | 'singkat' | 'pudar';
const KUNCI = 'dyadra:intro-sudah-dilihat';
const WARNA = ['#FFC400', '#12B76A', '#F04438', '#53B1FD', '#FFFFFF'];

let berjalan = false;

const buat = (kelas: string, induk: HTMLElement, gaya: Partial<CSSStyleDeclaration> = {}) => {
  const el = document.createElement('div');
  el.className = kelas;
  Object.assign(el.style, gaya);
  induk.append(el);
  return el;
};
const px = (n: number) => `${n}px`;
const geser = (el: HTMLElement, k: { x: number; y: number; skala?: number }) => {
  el.style.transform = `translate3d(${k.x}px,${k.y}px,0) scale(${k.skala ?? 1})`;
};

/** Ukur judul di halaman huruf demi huruf, supaya nama di intro persis sama susunannya. */
function ukurJudul(): BlokNama & { x: number; y: number } {
  const huruf = [...document.querySelectorAll<HTMLElement>('#nama .hn')].map((el) => {
    const r = el.getBoundingClientRect();
    const baris = el.closest('#nama-depan') ? 0 : 1;
    return { huruf: el.textContent!, x: r.left, y: r.top, w: r.width, h: r.height, ukuran: parseFloat(getComputedStyle(el).fontSize), baris };
  });
  const x = Math.min(...huruf.map((g) => g.x));
  const y = Math.min(...huruf.map((g) => g.y));
  return {
    x, y,
    w: Math.max(...huruf.map((g) => g.x + g.w)) - x,
    h: Math.max(...huruf.map((g) => g.y + g.h)) - y,
    huruf: huruf.map((g) => ({ ...g, x: g.x - x, y: g.y - y })),
  };
}

/** Dipanggil sekali saat halaman dibuka. Versinya sudah dipilih skrip kecil di index.html. */
export function mulaiIntroAwal() {
  const mode = document.documentElement.dataset.intro as Mode | undefined;
  if (mode) void jalankan(mode);
}

export function putarLagi() {
  if (berjalan) return;
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.dataset.intro = diam ? 'pudar' : 'penuh';
  scrollTo({ top: 0, behavior: 'instant' });
  void jalankan(diam ? 'pudar' : 'penuh');
}

async function jalankan(mode: Mode) {
  const akar = document.documentElement;
  const lapis = document.getElementById('intro')!;
  berjalan = true;
  akar.dataset.introJalan = '1';

  let berhenti = false;
  let bingkai = 0;
  const lepas = new AbortController();
  const tutup = () => {
    berhenti = true;
    cancelAnimationFrame(bingkai);
    lepas.abort();
    delete akar.dataset.intro;
    delete akar.dataset.introJalan;
    lapis.replaceChildren();
    lapis.removeAttribute('style');
    berjalan = false;
    try {
      localStorage.setItem(KUNCI, '1');
    } catch {
      /* penyimpanan diblokir: intro penuh diputar lagi lain kali */
    }
  };
  const pudarkan = (ms: number) => {
    if (berhenti) return;
    berhenti = true;
    cancelAnimationFrame(bingkai);
    lepas.abort();
    lapis.style.transition = `opacity ${ms}ms linear`;
    lapis.style.opacity = '0';
    setTimeout(tutup, ms);
  };
  // Klik, ketuk, tombol apa pun, atau mulai menggulir: langsung ke isi.
  for (const jenis of ['pointerdown', 'keydown', 'wheel', 'touchmove'])
    addEventListener(jenis, () => pudarkan(120), { signal: lepas.signal, passive: true });

  if (mode === 'pudar') return void requestAnimationFrame(() => pudarkan(200));

  // Huruf harus sudah siap, kalau tidak ukurannya salah. Layarnya sudah biru, jadi jeda ini tidak terlihat.
  await Promise.race([document.fonts.load('800 44px Overpass', 'Dyadra Tsaafiek'), new Promise((r) => setTimeout(r, 1500))]);
  await new Promise((r) => requestAnimationFrame(r));
  if (berhenti) return;

  scrollTo({ top: 0, behavior: 'instant' });
  const W = lapis.clientWidth;
  const H = lapis.clientHeight;
  // HP mengirim resize saat halaman dimuat atau bilah alamatnya bergerak. Hanya perubahan lebar yang merusak susunan.
  addEventListener('resize', () => { if (lapis.clientWidth !== W) pudarkan(120); }, { signal: lepas.signal });
  const memori = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  const hemat = memori < 4 || (navigator.hardwareConcurrency || 8) < 4;
  const a = buatAdegan(W, H, ukurJudul(), WARNA, hemat);
  const lengkap = mode === 'penuh';
  const ukur = () => {
    const r = ukurJudul();
    return { x: r.x, y: r.y, skala: 1 / a.skala };
  };
  let tujuan = ukur();
  let sudahUkur = false;

  // Urutan lapisan: tirai putih, nama tinta, jendela biru berisi nama putih, garis cursor, kawanan.
  const letakNama = { left: px(a.nama.x), top: px(a.nama.y), width: px(a.nama.w), height: px(a.nama.h) };
  const elTirai = buat('tirai', lapis);
  const namaTinta = buat('nama tinta', lapis, letakNama);
  const jendela = buat('jendela', lapis);
  const isi = buat('isi', jendela);
  const namaPutih = buat('nama', isi, letakNama);
  const huruf = a.huruf.map((g) => {
    const kotak = { left: px(g.x), top: px(g.y), width: px(g.w), height: px(g.h), fontSize: px(g.ukuran), lineHeight: px(g.h) };
    buat('huruf', namaTinta, kotak).textContent = g.huruf;
    const el = buat('huruf', namaPutih, kotak);
    el.textContent = g.huruf;
    return { el, pilih: lengkap ? buat('seleksi', el) : null };
  });
  const caret = buat('caret', lapis);
  const kawanan = lengkap
    ? a.cursor.map((k) => {
        const c = buatCursor(k.label, k.warna);
        lapis.append(c.el);
        return c;
      })
    : [];

  const gambar = (t: number) => {
    elTirai.style.opacity = String(tirai(t));
    const n = keadaanNama(a, tujuan, t);
    geser(namaTinta, n);
    geser(namaPutih, n);
    // Jendela biru bergeser ke kiri dan isinya digeser balik, jadi tepinya tajam juga di tengah huruf.
    const tepi = tepiBiru(a, t);
    geser(jendela, { x: tepi - W, y: 0 });
    geser(isi, { x: W - tepi, y: 0 });
    const c = keadaanCaret(a, t);
    caret.style.opacity = String(c.tampak);
    caret.style.transform = `translate3d(${c.x}px,${c.y - H / 2}px,0) scaleY(${c.panjang})`;
    if (!lengkap) return;
    kawanan.forEach((k, i) => k.gambar(keadaanCursor(a.cursor[i], t)));
    if (t > WAKTU.memanjang) return;
    for (const k of a.cursor) {
      const b = keadaanBawaan(k, t);
      for (const i of k.bawa) {
        const h = huruf[i];
        h.el.style.opacity = String(b.tampak);
        geser(h.el, b);
        h.pilih!.style.opacity = String(b.kotak);
      }
    }
  };

  let t: number = lengkap ? 0 : WAKTU.mulaiSingkat;
  let lalu: number | null = null;
  const langkah = (kini: number) => {
    if (berhenti) return;
    // Kalau perangkat tersendat, intro melambat sedikit dan tidak melompat.
    if (lalu !== null) t += Math.min(50, kini - lalu);
    lalu = kini;
    if (t >= WAKTU.selesai) return tutup();
    if (!sudahUkur && t > WAKTU.sapu - 60) {
      tujuan = ukur();
      sudahUkur = true;
    }
    gambar(t);
    bingkai = requestAnimationFrame(langkah);
  };
  gambar(t);
  bingkai = requestAnimationFrame(langkah);
}
