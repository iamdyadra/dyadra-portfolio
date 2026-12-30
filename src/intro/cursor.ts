/** Satu cursor: panah, label pil, dan ekor cahaya. Hanya transform dan opacity yang berubah. */
export type Keadaan = { x: number; y: number; tampak: number; arah: number; ekor: number; terang: number; skala?: number };

export function buatCursor(label: string, warna: string) {
  const el = document.createElement('div');
  el.className = 'cursor';
  el.style.setProperty('--w', warna);
  el.innerHTML =
    '<i class="ekor"></i><svg width="18" height="18" viewBox="0 0 18 18"><path d="M1 1 L16.5 7 L9.6 9.6 L7 16.5 Z" fill="currentColor" stroke="#0A1B3D" stroke-opacity=".25" stroke-width=".75" stroke-linejoin="round"/></svg><b></b>';
  const pil = el.querySelector('b')!;
  if (label) pil.textContent = label;
  else pil.remove();
  const ekor = el.firstElementChild as HTMLElement;
  return {
    el,
    pil,
    gambar(k: Keadaan) {
      el.style.opacity = String(k.tampak);
      if (!k.tampak) return;
      el.style.transform = `translate3d(${k.x}px,${k.y}px,0)${k.skala === undefined ? '' : ` scale(${k.skala})`}`;
      ekor.style.opacity = String(k.terang);
      ekor.style.transform = `rotate(${k.arah + Math.PI}rad) scaleX(${Math.max(0.01, k.ekor / 100)})`;
    },
  };
}
