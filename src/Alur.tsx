import { useState } from 'react';
import { konten, type Langkah } from './content';

/** Denah isometrik. x ke kanan bawah, y ke kiri bawah, z ke atas. */
const U = 40;
const titik = (x: number, y: number, z = 0): [number, number] => [(x - y) * 0.866 * U, (x + y) * 0.5 * U - z * U];
const poligon = (...t: [number, number][]) => t.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

const PUTIH = '#FFFFFF', KUNING = '#FFC400', HIJAU = '#12B76A', MERAH = '#F04438', LANGIT = '#53B1FD', TINTA = '#0A1B3D', ABU = '#DCE3EE';

/** Balok: sisi atas terang, kiri sedang, kanan gelap. */
function Balok({ x, y, z = 0, p, l, t, w }: { x: number; y: number; z?: number; p: number; l: number; t: number; w: string }) {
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
const Lantai = ({ x, y, p, l, w, o = 1 }: { x: number; y: number; p: number; l: number; w: string; o?: number }) => (
  <polygon points={poligon(titik(x, y), titik(x + p, y), titik(x + p, y + l), titik(x, y + l))} fill={w} opacity={o} />
);

function Truk({ x, w }: { x: number; w: string }) {
  return (
    <g>
      <Balok x={x + 0.1} y={0.25} p={2.7} l={1.05} t={0.28} w={TINTA} />
      <Balok x={x} y={0.15} z={0.28} p={1.95} l={1.25} t={1.35} w={PUTIH} />
      <polygon points={poligon(titik(x, 1.4, 0.72), titik(x + 1.95, 1.4, 0.72), titik(x + 1.95, 1.4, 0.98), titik(x, 1.4, 0.98))} fill={w} />
      <Balok x={x + 2.05} y={0.2} z={0.28} p={0.8} l={1.15} t={0.95} w={w} />
      <polygon points={poligon(titik(x + 2.85, 0.32, 0.72), titik(x + 2.85, 1.23, 0.72), titik(x + 2.85, 1.23, 1.12), titik(x + 2.85, 0.32, 1.12))} fill={TINTA} />
      <polygon points={poligon(titik(x + 2.2, 1.35, 0.72), titik(x + 2.7, 1.35, 0.72), titik(x + 2.7, 1.35, 1.12), titik(x + 2.2, 1.35, 1.12))} fill={TINTA} />
    </g>
  );
}

const ISI_RAK = [
  [LANGIT, KUNING, PUTIH, HIJAU],
  [KUNING, HIJAU, null, LANGIT],
  [PUTIH, MERAH, LANGIT, KUNING],
];
function Rak({ x, terisi }: { x: number; terisi: boolean }) {
  return (
    <g>
      {ISI_RAK.map((baris, n) => {
        const z = n * 0.82;
        return (
          <g key={n}>
            <Balok x={x} y={0.2} z={z} p={3.2} l={1} t={0.08} w={ABU} />
            {baris.map((w, i) =>
              w
                ? <Balok key={i} x={x + 0.1 + i * 0.78} y={0.35} z={z + 0.08} p={0.62} l={0.72} t={0.52} w={w} />
                : <g key={i} className="kotak-rak" style={{ opacity: terisi ? 1 : 0 }}><Balok x={x + 0.1 + i * 0.78} y={0.35} z={z + 0.08} p={0.62} l={0.72} t={0.52} w={MERAH} /></g>,
            )}
          </g>
        );
      })}
      {[0, 3.12].map((d) => <Balok key={d} x={x + d} y={1.14} p={0.08} l={0.08} t={2.4} w={TINTA} />)}
    </g>
  );
}

function Meja({ x }: { x: number }) {
  return (
    <g>
      {[[0.05, 0.25], [1.27, 0.25], [0.05, 1], [1.27, 1]].map(([a, b]) => <Balok key={`${a}${b}`} x={x + a} y={b} p={0.08} l={0.08} t={0.7} w={TINTA} />)}
      <Balok x={x} y={0.2} z={0.7} p={1.4} l={0.95} t={0.08} w={PUTIH} />
      <Balok x={x + 0.45} y={0.35} z={0.78} p={0.62} l={0.06} t={0.5} w={TINTA} />
      <polygon points={poligon(titik(x + 0.5, 0.42, 0.84), titik(x + 1.02, 0.42, 0.84), titik(x + 1.02, 0.42, 1.22), titik(x + 0.5, 0.42, 1.22))} fill={LANGIT} />
      <Balok x={x + 0.15} y={0.7} z={0.78} p={0.4} l={0.3} t={0.04} w={KUNING} />
    </g>
  );
}

function Forklift({ muat }: { muat: boolean }) {
  return (
    <g>
      <Balok x={-0.95} y={0} p={0.95} l={0.7} t={0.16} w={TINTA} />
      <Balok x={-0.95} y={0} z={0.16} p={0.4} l={0.7} t={0.5} w={KUNING} />
      <Balok x={-0.55} y={0} z={0.16} p={0.5} l={0.7} t={0.22} w={KUNING} />
      {[[-0.9, 0.02], [-0.12, 0.02], [-0.9, 0.62], [-0.12, 0.62]].map(([a, b]) => <Balok key={`${a}${b}`} x={a} y={b} z={0.38} p={0.06} l={0.06} t={0.9} w={TINTA} />)}
      <Balok x={-0.95} y={0} z={1.28} p={0.95} l={0.7} t={0.07} w={KUNING} />
      <Balok x={0.02} y={0.08} p={0.08} l={0.54} t={1.45} w={TINTA} />
      <Balok x={0.1} y={0.12} z={0.06} p={0.7} l={0.46} t={0.05} w={ABU} />
      <g className="kotak-rak" style={{ opacity: muat ? 1 : 0 }}><Balok x={0.12} y={0.04} z={0.11} p={0.62} l={0.62} t={0.52} w={MERAH} /></g>
    </g>
  );
}

/** Tiap tempat: petak di lantai, posisi forklift, dan ujung cursor penunjuk. */
const TEMPAT: Record<Langkah['id'], { x: number; p: number; forklift: number; cursor: [number, number, number] }> = {
  terima: { x: 0, p: 2.95, forklift: 1.5, cursor: [1.3, 1.4, 1.5] },
  simpan: { x: 3.6, p: 3.2, forklift: 5.2, cursor: [5.9, 1.1, 1.2] },
  cocokkan: { x: 7.4, p: 1.4, forklift: 7.9, cursor: [8.3, 1, 1.25] },
  kirim: { x: 9.4, p: 2.95, forklift: 10.8, cursor: [10.7, 1.4, 1.5] },
};

export function Alur() {
  const [ke, setKe] = useState(0);
  const { alur } = konten;
  const kini = alur[ke];
  const tempat = TEMPAT[kini.id];
  const [fx, fy] = titik(tempat.forklift, 2.35);
  const [cx, cy] = titik(...tempat.cursor);
  return (
    <section id="alur" className="alur" aria-labelledby="judul-alur">
      <div className="lebar alur-isi">
        <div className="alur-teks">
          <h2 id="judul-alur" className="judul">Pekerjaan saya di gudang</h2>
          <p>Pilih satu bagian gudang untuk melihat apa yang pernah saya kerjakan di sana.</p>
          <ol className="langkah-alur">
            {alur.map((a, i) => (
              <li key={a.id} className={i === ke ? 'buka' : undefined}>
                <button type="button" aria-expanded={i === ke} aria-controls={`alur-${a.id}`} onClick={() => setKe(i)}>{a.nama}</button>
                <div id={`alur-${a.id}`} className="alur-poin">
                  <ul>
                    {a.poin.map(([id, n]) => {
                      const p = konten.pekerjaan.find((x) => x.id === id)!;
                      return <li key={id}>{p.poin[n]}<span>{p.jabatan}, {p.perusahaan}</span></li>;
                    })}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <svg className="denah" viewBox="-155 -85 620 430" aria-hidden="true">
          <Lantai x={-0.4} y={-0.3} p={13.2} l={4.1} w="#2A66EE" />
          {/* Marka lantai jalur forklift */}
          <Lantai x={-0.4} y={1.95} p={13.2} l={0.07} w={KUNING} />
          <Lantai x={-0.4} y={3.35} p={13.2} l={0.07} w={KUNING} />
          {alur.map((a, i) => (
            <g key={a.id} className={i === ke ? 'petak aktif' : 'petak'}>
              <Lantai x={TEMPAT[a.id].x - 0.15} y={-0.05} p={TEMPAT[a.id].p + 0.3} l={1.75} w={PUTIH} />
            </g>
          ))}
          <g onClick={() => setKe(0)}><Truk x={0} w={HIJAU} /></g>
          <g onClick={() => setKe(1)}><Rak x={3.6} terisi={ke === 1} /></g>
          <g onClick={() => setKe(2)}><Meja x={7.4} /></g>
          <g onClick={() => setKe(3)}><Truk x={9.4} w={LANGIT} /></g>
          <g className="gerak" style={{ transform: `translate(${fx}px,${fy}px)` }}><Forklift muat={ke !== 1} /></g>
          <g className="gerak penunjuk" style={{ transform: `translate(${cx}px,${cy}px)` }}>
            <path d="M0 0 L23 9 L12.8 12.8 L9 23 Z" fill={KUNING} stroke={TINTA} strokeOpacity=".25" strokeLinejoin="round" />
            {/* Dua tempat paling kanan: label di kiri atas panah supaya tidak terpotong tepi. */}
            <foreignObject x={ke > 1 ? -304 : 17} y={ke > 1 ? -42 : 19} width="300" height="60" className={ke > 1 ? 'kiri' : undefined}><b>{kini.nama}</b></foreignObject>
          </g>
        </svg>
      </div>
    </section>
  );
}
