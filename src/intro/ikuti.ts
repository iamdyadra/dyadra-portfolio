import { buatCursor } from './cursor';
import type { Seret } from './seret';

/** Enam cursor, masing-masing dengan jeda (ms) dan jarak berbeda dari penunjuk. */
const PENGIKUT = [
  { label: 'Stok', warna: '#FFC400', jeda: 60, dx: 22, dy: 20 },
  { label: 'SAP', warna: '#12B76A', jeda: 110, dx: 46, dy: -42 },
  { label: 'Forklift', warna: '#F04438', jeda: 165, dx: -92, dy: -30 },
  { label: 'WMS', warna: '#53B1FD', jeda: 225, dx: 96, dy: 6 },
  { label: 'Inbound', warna: '#DCE3EE', jeda: 290, dx: -104, dy: 34 },
  { label: 'Layout', warna: '#FFC400', jeda: 360, dx: -24, dy: 62 },
];

/**
 * Mouse: kawanan mengikuti selama penunjuk ada di area nama.
 * Sentuh: tahan 220 ms lalu geser. Sebelum itu gerakan jari tetap milik scroll.
 */
export function pasangPengikut(area: HTMLElement, seret: Seret) {
  const lepas = new AbortController();
  const { signal } = lepas;
  const diam = matchMedia('(prefers-reduced-motion: reduce)');
  const lapis = document.createElement('div');
  lapis.className = 'pengikut';
  lapis.setAttribute('aria-hidden', 'true');
  const kawanan = PENGIKUT.map((p) => {
    const c = buatCursor(p.label, p.warna);
    lapis.append(c.el);
    return { ...p, c, x: 0, y: 0 };
  });

  let x = 0;
  let y = 0;
  let aktif = false;
  let bingkai = 0;
  let lalu = 0;
  let tHenti: ReturnType<typeof setTimeout> | undefined;
  let tDiam: ReturnType<typeof setTimeout> | undefined;

  const langkah = (kini: number) => {
    const dt = Math.min(34, Math.max(1, kini - lalu));
    lalu = kini;
    for (const k of kawanan) {
      const a = 1 - Math.exp(-dt / k.jeda);
      const vx = ((x + k.dx - k.x) * a) / dt;
      const vy = ((y + k.dy - k.y) * a) / dt;
      k.x += vx * dt;
      k.y += vy * dt;
      const laju = Math.hypot(vx, vy);
      k.c.gambar({ x: k.x, y: k.y, tampak: 1, arah: Math.atan2(vy, vx), ekor: Math.min(120, laju * 70), terang: Math.min(1, Math.max(0, (laju - 0.05) / 0.4)) });
    }
    bingkai = requestAnimationFrame(langkah);
  };
  const mulai = () => {
    if (aktif || diam.matches || document.documentElement.dataset.intro) return;
    aktif = true;
    clearTimeout(tHenti);
    if (!lapis.isConnected) {
      document.body.append(lapis);
      for (const k of kawanan) Object.assign(k, { x, y });
      lalu = performance.now();
      bingkai = requestAnimationFrame(langkah);
      void lapis.offsetWidth;
    }
    lapis.classList.add('tampak');
  };
  const berhenti = () => {
    clearTimeout(tDiam);
    if (!aktif) return;
    aktif = false;
    lapis.classList.remove('tampak');
    tHenti = setTimeout(() => {
      cancelAnimationFrame(bingkai);
      lapis.remove();
    }, 420);
  };

  area.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    mulai();
    clearTimeout(tDiam);
    tDiam = setTimeout(berhenti, 1600);
  }, { signal });
  area.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && berhenti(), { signal });

  let tTahan: ReturnType<typeof setTimeout> | undefined;
  let awal = { x: 0, y: 0 };
  let ditahan = false;
  area.addEventListener('touchstart', (e) => {
    clearTimeout(tTahan);
    if (e.touches.length > 1) return;
    x = awal.x = e.touches[0].clientX;
    y = awal.y = e.touches[0].clientY;
    tTahan = setTimeout(() => {
      ditahan = true;
      seret.ambil(awal.x, awal.y);
      mulai();
    }, 220);
  }, { signal, passive: true });
  area.addEventListener('touchmove', (e) => {
    const s = e.touches[0];
    if (ditahan) {
      if (e.cancelable) e.preventDefault();
      x = s.clientX;
      y = s.clientY;
      seret.geser(x, y);
    } else if (Math.hypot(s.clientX - awal.x, s.clientY - awal.y) > 8) clearTimeout(tTahan);
  }, { signal, passive: false });
  const angkat = () => {
    clearTimeout(tTahan);
    ditahan = false;
    seret.lepas();
    berhenti();
  };
  area.addEventListener('touchend', angkat, { signal });
  area.addEventListener('touchcancel', angkat, { signal });
  area.addEventListener('contextmenu', (e) => ditahan && e.preventDefault(), { signal });

  return () => {
    lepas.abort();
    for (const w of [tHenti, tDiam, tTahan]) clearTimeout(w);
    cancelAnimationFrame(bingkai);
    lapis.remove();
  };
}
