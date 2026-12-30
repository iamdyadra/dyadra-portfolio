/** Gambar isometrik. x ke kanan bawah, y ke kiri bawah, z ke atas. */
const U = 40;
export const titik = (x: number, y: number, z = 0): [number, number] => [(x - y) * 0.866 * U, (x + y) * 0.5 * U - z * U];
export const poligon = (...t: [number, number][]) => t.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

export const PUTIH = '#FFFFFF', KUNING = '#FFC400', HIJAU = '#12B76A', MERAH = '#F04438', LANGIT = '#53B1FD', TINTA = '#0A1B3D', ABU = '#DCE3EE';

/** Balok: sisi atas terang, kiri sedang, kanan gelap. */
export function Balok({ x, y, z = 0, p, l, t, w }: { x: number; y: number; z?: number; p: number; l: number; t: number; w: string }) {
  const [X, Y, Z] = [x + p, y + l, z + t];
  const kiri = poligon(titik(x, Y, z), titik(X, Y, z), titik(X, Y, Z), titik(x, Y, Z));
  const kanan = poligon(titik(X, y, z), titik(X, Y, z), titik(X, Y, Z), titik(X, y, Z));
  return (
    <g>
      <polygon points={poligon(titik(x, y, Z), titik(X, y, Z), titik(X, Y, Z), titik(x, Y, Z))} fill={w} />
      <polygon points={kiri} fill={w} /><polygon points={kiri} fill={TINTA} opacity={0.14} />
      <polygon points={kanan} fill={w} /><polygon points={kanan} fill={TINTA} opacity={0.32} />
    </g>
  );
}

/**
 * Satu kotak yang melayang di latar. dalam = kedalaman: makin besar makin dekat, makin besar geserannya
 * saat halaman digulir atau mouse bergerak (lihat paralaks.ts).
 */
export function Kotak({ w, dalam, kelas }: { w: string; dalam: number; kelas: string }) {
  return (
    <svg className={`kotak3d ${kelas}`} data-dalam={dalam} viewBox="-36 -42 72 84" aria-hidden="true">
      <Balok x={0} y={0} p={1} l={1} t={1} w={w} />
      <polygon points={poligon(titik(0.4, 0, 1), titik(0.6, 0, 1), titik(0.6, 1, 1), titik(0.4, 1, 1))} fill={PUTIH} opacity={0.55} />
      <polygon points={poligon(titik(0.4, 1, 1), titik(0.6, 1, 1), titik(0.6, 1, 0.68), titik(0.4, 1, 0.68))} fill={PUTIH} opacity={0.45} />
    </svg>
  );
}
