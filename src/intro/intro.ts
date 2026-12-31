import { buatCursor } from './cursor';
import {
  bobotNama, buatAdegan, keadaanBawaan, keadaanCaret, keadaanCursor, keadaanGapura, keadaanNama, tepiBiru, tirai, WAKTU, type BlokNama,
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

/**
 * Satu gapura: rak kiri, rak kanan, dan lampu. Tiap bagian menjadi lapisan kecil sendiri, bukan satu gambar
 * selebar layar, karena lapisan besar yang isinya kosong tetap berat digambar di Safari.
 * Titik pusat skalanya sama, yaitu tengah layar, jadi ketiganya tetap bergerak sebagai satu benda.
 */
function gambarGapura(W: number, H: number, ke: number) {
  const lebar = Math.max(W * 0.17, 60);
  const [atas, bawah, tingkat] = [H * 0.08, H * 0.92, 4];
  const tinggi = (bawah - atas) / tingkat;
  const potong = (x: number, y: number, w: number, h: number, isi: string) => ({
    x, y, pusat: `${W / 2 - x}px ${H / 2 - y}px`,
    svg: `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${isi}</svg>`,
  });
  const bagian = [potong(W * 0.4, H * 0.03, W * 0.2, 5, `<rect x="${W * 0.4}" y="${H * 0.03}" width="${W * 0.2}" height="5" rx="2" fill="#fff" opacity=".75"/>`)];
  for (const sisi of [0, 1]) {
    const x0 = sisi ? W - lebar : 0;
    let isi = '';
    for (let n = 0; n < tingkat; n++) {
      const dasar = atas + (n + 1) * tinggi;
      for (let k = 0; k < 2; k++) {
        const acak = (ke * 7 + sisi * 3 + n * 5 + k * 2) % 9;
        if (acak === 4) continue;
        const w = lebar * 0.4;
        const h = tinggi * (0.42 + (acak % 3) * 0.13);
        const x = x0 + lebar * 0.07 + k * lebar * 0.46;
        isi += `<rect x="${x}" y="${dasar - h - 3}" width="${w}" height="${h}" rx="2" fill="${WARNA[acak % WARNA.length]}"/><rect x="${x + w * 0.4}" y="${dasar - h - 3}" width="${w * 0.2}" height="${h}" fill="#0A1B3D" opacity=".13"/>`;
      }
      isi += `<rect x="${x0}" y="${dasar - 3}" width="${lebar}" height="5" fill="#DCE3EE"/>`;
    }
    for (const x of [x0, x0 + lebar - 5]) isi += `<rect x="${x}" y="${atas}" width="5" height="${bawah - atas}" fill="#0A1B3D"/>`;
    bagian.push(potong(x0, atas, lebar, bawah - atas + 2, isi));
  }
  return bagian;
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
  const jumlahGapura = lengkap ? (hemat ? 4 : 7) : 0;
  const lantai = lengkap ? buat('lantai', isi) : null;
  if (lantai)
    lantai.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M${W * 0.497} ${H * 0.5}L${W * 0.2} ${H}h${W * 0.022}L${W * 0.499} ${H * 0.5}zM${W * 0.503} ${H * 0.5}L${W * 0.8} ${H}h${-W * 0.022}L${W * 0.501} ${H * 0.5}z" fill="#FFC400"/></svg>`;
  const gapura = Array.from({ length: jumlahGapura }, (_, i) => {
    return gambarGapura(W, H, i).map((g) => {
      const el = buat('gapura', isi, { left: px(g.x), top: px(g.y), transformOrigin: g.pusat });
      el.innerHTML = g.svg;
      return el;
    });
  });
  const lapisNama = buat('isi', isi);
  const namaPutih = buat('nama', lapisNama, letakNama);
  const huruf = a.huruf.map((g) => {
    const kotak = { left: px(g.x), top: px(g.y), width: px(g.w), height: px(g.h), fontSize: px(g.ukuran), lineHeight: px(g.h) };
    buat('huruf', namaTinta, kotak).textContent = g.huruf;
    const el = buat('huruf', namaPutih, kotak);
    el.textContent = g.huruf;
    return { el, pilih: lengkap ? buat('seleksi', el) : null };
  });
  const caret = buat('caret', lapis);
  const lapisKawanan = buat('isi', lapis);
  const kawanan = lengkap
    ? a.cursor.map((k) => {
        const c = buatCursor(k.label, k.warna);
        lapisKawanan.append(c.el);
        return c;
      })
    : [];

  // Parallax: lapisan dekat bergeser lebih jauh dari yang jauh. Tanpa mouse, kamera berayun pelan sendiri.
  const arah = { x: 0, y: 0 };
  const intip = { x: 0, y: 0 };
  let adaMouse = false;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    adaMouse = true;
    arah.x = (e.clientX / W) * 2 - 1;
    arah.y = (e.clientY / H) * 2 - 1;
  }, { signal: lepas.signal, passive: true });

  const gambar = (t: number) => {
    if (lengkap) {
      if (!adaMouse) Object.assign(arah, { x: Math.sin(t / 620) * 0.6, y: Math.cos(t / 800) * 0.35 });
      intip.x += (arah.x - intip.x) * 0.09;
      intip.y += (arah.y - intip.y) * 0.09;
      gapura.forEach((bagian, i) => {
        const g = keadaanGapura(i, jumlahGapura, t);
        // Lewat skala ini rak dan lampunya sudah di luar layar, jadi tidak perlu digambar.
        const terlihat = g.tampak > 0.004 && g.skala < 1.9;
        const letak = { x: -intip.x * W * 0.045 * g.skala, y: -intip.y * H * 0.035 * g.skala, skala: g.skala };
        for (const el of bagian) {
          el.style.visibility = terlihat ? 'visible' : 'hidden';
          if (!terlihat) continue;
          el.style.opacity = String(g.tampak);
          el.style.zIndex = String(Math.round(100 - g.jarak * 10));
          geser(el, letak);
        }
      });
      lantai!.style.opacity = String(0.7 * Math.min(1, t / 250) * (1 - 0.6 * Math.min(1, t / WAKTU.cincin)));
      const b = bobotNama(t);
      const maju = { x: intip.x * 14 * b, y: intip.y * 10 * b };
      geser(lapisNama, maju);
      geser(lapisKawanan, maju);
    }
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
    if (t > WAKTU.memanjang + 100) return;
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
