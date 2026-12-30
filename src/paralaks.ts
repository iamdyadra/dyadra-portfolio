/**
 * Elemen ber-data-dalam bergeser sesuai kedalamannya saat halaman digulir dan mouse bergerak.
 * Hanya transform yang diubah, dan perhitungan berhenti begitu semuanya diam.
 */
export function pasangParalaks() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lepas = new AbortController();
  const { signal } = lepas;
  const lebar = matchMedia('(min-width: 60rem)');
  type Lapis = { el: HTMLElement | SVGElement; dalam: number; jangkar: number; kotak: boolean; sela: boolean };
  let lapis: Lapis[] = [];
  let bingkai = 0;
  const arah = { x: 0, y: 0 };
  const kini = { x: 0, y: 0, gulir: scrollY };

  const ukur = () => {
    lapis = [...document.querySelectorAll<HTMLElement | SVGElement>('[data-dalam]')].map((el) => {
      // Bagian Profil diam di posisi awal halaman. Bagian lain diam saat berada di tengah layar.
      // Kotak di sela bagian hanya naik ke ruang biru, supaya tidak pernah menimpa teks di bawahnya.
      const induk = el.closest('section, .sela')!;
      const r = induk.getBoundingClientRect();
      const sela = induk.classList.contains('sela');
      const jangkar = induk.id === 'profil' ? 0 : r.top + scrollY + r.height / 2 - (sela ? innerHeight : innerHeight / 2);
      return { el, dalam: Number(el.dataset.dalam), jangkar, kotak: el.classList.contains('kotak3d'), sela };
    });
    minta();
  };
  const langkah = () => {
    kini.x += (arah.x - kini.x) * 0.1;
    kini.y += (arah.y - kini.y) * 0.1;
    kini.gulir += (scrollY - kini.gulir) * 0.22;
    for (const l of lapis) {
      const jarak = kini.gulir - l.jangkar;
      if (Math.abs(jarak) > innerHeight * 1.6) continue;
      // Gambar denah hanya bergerak di laptop. Di HP posisinya menempel di atas layar.
      if (!l.kotak && !lebar.matches) {
        l.el.style.transform = '';
        continue;
      }
      const x = -kini.x * l.dalam * 26;
      const laju = l.sela ? (lebar.matches ? 0.13 : 0.025) : l.kotak ? 0.32 : 0.16;
      const y = -kini.y * l.dalam * 18 - (l.sela ? Math.max(0, jarak) : jarak) * l.dalam * laju;
      l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${l.kotak ? ` rotate(${(jarak * l.dalam * 0.02).toFixed(2)}deg)` : ''}`;
    }
    const diam = Math.abs(arah.x - kini.x) + Math.abs(arah.y - kini.y) < 0.004 && Math.abs(scrollY - kini.gulir) < 0.3;
    bingkai = diam ? 0 : requestAnimationFrame(langkah);
  };
  const minta = () => { bingkai ||= requestAnimationFrame(langkah); };

  addEventListener('scroll', minta, { signal, passive: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    arah.x = (e.clientX / innerWidth) * 2 - 1;
    arah.y = (e.clientY / innerHeight) * 2 - 1;
    minta();
  }, { signal, passive: true });
  // Tinggi halaman berubah saat poin dibuka atau barang ditambah.
  const ro = new ResizeObserver(ukur);
  ro.observe(document.body);
  return () => {
    lepas.abort();
    ro.disconnect();
    cancelAnimationFrame(bingkai);
  };
}
