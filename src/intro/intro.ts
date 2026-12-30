import { buatCursor } from './cursor';
import {
  buatAdegan, HURUF_NAMA, keadaanBawaan, keadaanCaret, keadaanCursor, keadaanNama, tepiBiru, tirai, WAKTU,
} from './linimasa';

export type Mode = 'penuh' | 'singkat' | 'pudar';
const KUNCI = 'dyadra:intro-sudah-dilihat';
const WARNA = ['#FFC400', '#12B76A', '#F04438', '#53B1FD', '#FFFFFF'];
/** Sama dengan line-height nama di gaya.css. */
const RASIO_BARIS = 52 / 44;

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
  for (const jenis of ['pointerdown', 'keydown', 'wheel', 'touchmove', 'resize'])
    addEventListener(jenis, () => pudarkan(120), { signal: lepas.signal, passive: true });

  if (mode === 'pudar') return void requestAnimationFrame(() => pudarkan(200));

  // Huruf harus sudah siap, kalau tidak ukurannya salah. Layarnya sudah biru, jadi jeda ini tidak terlihat.
  await Promise.race([document.fonts.load('800 44px Overpass', 'Dyadra'), new Promise((r) => setTimeout(r, 1500))]);
  await new Promise((r) => requestAnimationFrame(r));
  if (berhenti) return;

  scrollTo({ top: 0, behavior: 'instant' });
  const judul = document.getElementById('nama-depan')!;
  const W = lapis.clientWidth;
  const H = lapis.clientHeight;
  const memori = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  const hemat = memori < 4 || (navigator.hardwareConcurrency || 8) < 4;
  const a = buatAdegan(W, H, RASIO_BARIS, WARNA, hemat);
  const lengkap = mode === 'penuh';
  const ukur = () => {
    const r = judul.getBoundingClientRect();
    return { x: r.left, y: r.top, skala: parseFloat(getComputedStyle(judul).fontSize) / a.ukuranHuruf };
  };
  let tujuan = ukur();
  let sudahUkur = false;

  // Urutan lapisan: tirai putih, nama tinta, jendela biru berisi nama putih, garis cursor, kawanan.
  const letakNama = { left: px(a.nama.x), top: px(a.nama.y), width: px(a.nama.w), height: px(a.nama.h), fontSize: px(a.ukuranHuruf), lineHeight: px(a.tinggiBaris) };
  const elTirai = buat('tirai', lapis);
  const namaTinta = buat('nama tinta', lapis, letakNama);
  const jendela = buat('jendela', lapis);
  const isi = buat('isi', jendela);
  const papan: HTMLElement[] = [];
  const balok: { el: HTMLElement; ke: number }[] = [];
  if (lengkap) {
    for (const n of [0, 1])
      papan.push(buat('papan', isi, { left: px(a.rak.x - 4), top: px(a.rak.y + (n * a.rak.h) / 2 + a.balok[0].h + 2), width: px(a.rak.w + 8) }));
    for (const b of a.balok)
      balok.push({ el: buat('balok', isi, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h), background: b.warna }), ke: b.cursor });
  }
  const namaPutih = buat('nama', isi, letakNama);
  const huruf = HURUF_NAMA.map((g) => {
    const kotak = { left: px(g.x * a.ukuranHuruf), width: px(g.lebar * a.ukuranHuruf) };
    buat('huruf', namaTinta, kotak).textContent = g.huruf;
    const el = buat('huruf', namaPutih, kotak);
    el.textContent = g.huruf;
    return { el, pilih: lengkap ? buat('seleksi', el) : null };
  });
  const pembawa = a.cursor.filter((k) => k.jenis === 'huruf');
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
    huruf.forEach((h, i) => {
      const b = keadaanBawaan(pembawa[i], t);
      h.el.style.opacity = String(b.tampak);
      geser(h.el, b);
      h.pilih!.style.opacity = String(b.kotak);
    });
    for (const b of balok) {
      const k = keadaanBawaan(a.cursor[b.ke], t);
      b.el.style.opacity = String(k.tampak);
      geser(b.el, k);
    }
    for (const p of papan) p.style.opacity = String(0.45 * Math.min(1, Math.max(0, (t - 500) / 300)));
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
