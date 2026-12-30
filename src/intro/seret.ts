/** Huruf nama bisa diambil dan digeser, lalu kembali ke tempatnya dengan pegas. */
export type Seret = { ambil: (x: number, y: number) => void; geser: (x: number, y: number) => void; lepas: () => void; copot: () => void };

const KAKU = 210;
const REDAM = 15;

export function pasangSeret(area: HTMLElement): Seret {
  const lepasSemua = new AbortController();
  const { signal } = lepasSemua;
  const diam = matchMedia('(prefers-reduced-motion: reduce)');
  type Huruf = { el: HTMLElement; x: number; y: number; vx: number; vy: number };
  const huruf: Huruf[] = [...area.querySelectorAll<HTMLElement>('.hn')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 }));
  let pegang: Huruf | null = null;
  let awal = { x: 0, y: 0 };
  let bingkai = 0;
  let lalu = 0;

  const taruh = (h: Huruf) => {
    h.el.style.left = `${h.x}px`;
    h.el.style.top = `${h.y}px`;
  };
  const langkah = (kini: number) => {
    const dt = Math.min(0.03, (kini - lalu) / 1000);
    lalu = kini;
    let sisa = false;
    for (const h of huruf) {
      if (h === pegang || !(h.x || h.y || h.vx || h.vy)) continue;
      h.vx += (-KAKU * h.x - REDAM * h.vx) * dt;
      h.vy += (-KAKU * h.y - REDAM * h.vy) * dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (Math.hypot(h.x, h.y) < 0.2 && Math.hypot(h.vx, h.vy) < 4) h.x = h.y = h.vx = h.vy = 0;
      else sisa = true;
      taruh(h);
    }
    bingkai = sisa ? requestAnimationFrame(langkah) : 0;
  };

  const seret: Seret = {
    ambil(x, y) {
      if (diam.matches || document.documentElement.dataset.intro) return;
      const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('.hn');
      pegang = huruf.find((h) => h.el === el) ?? null;
      if (!pegang) return;
      awal = { x: x - pegang.x, y: y - pegang.y };
      pegang.el.classList.add('dipegang');
    },
    geser(x, y) {
      if (!pegang) return;
      pegang.x = x - awal.x;
      pegang.y = y - awal.y;
      taruh(pegang);
    },
    lepas() {
      if (!pegang) return;
      pegang.el.classList.remove('dipegang');
      pegang.vx = pegang.vy = 0;
      pegang = null;
      if (!bingkai) {
        lalu = performance.now();
        bingkai = requestAnimationFrame(langkah);
      }
    },
    copot() {
      lepasSemua.abort();
      cancelAnimationFrame(bingkai);
    },
  };

  area.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    seret.ambil(e.clientX, e.clientY);
    if (pegang) e.preventDefault();
  }, { signal });
  addEventListener('pointermove', (e) => e.pointerType !== 'touch' && seret.geser(e.clientX, e.clientY), { signal });
  for (const jenis of ['pointerup', 'pointercancel', 'blur'] as const)
    addEventListener(jenis, (e) => !(e instanceof PointerEvent && e.pointerType === 'touch') && seret.lepas(), { signal });
  return seret;
}
