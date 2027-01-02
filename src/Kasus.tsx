import { useEffect, useRef, useState } from 'react';
import { Forklift, Lantai } from './Alur';
import { ABU, Balok, HIJAU, KUNING, LANGIT, MERAH, PUTIH, TINTA, titik } from './Balok';
import { konten, type Kasus as SatuKasus } from './content';

const geser = ([x, y]: [number, number], putar = 0) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${putar}deg)` });

/** Palet: posisi rapi, warna, tinggi tumpukan, lalu geseran [x, y] saat berantakan. */
const BARIS_BELAKANG = [
  [0.3, LANGIT, 2, 0.15, 0.1], [1.6, LANGIT, 2, 0.3, 1.0], [2.9, HIJAU, 1, 0.05, 0.25], [4.2, HIJAU, 2, 0.35, 1.25], [5.5, HIJAU, 1, 0.1, 0.35],
] as const;
const BARIS_DEPAN = [
  [0.3, KUNING, 1, -0.1, -0.75], [1.6, KUNING, 2, 0.1, 0.1], [2.9, KUNING, 2, 0.25, -0.95], [4.2, MERAH, 1, 0.15, 0.05], [5.5, MERAH, 2, 0, -0.7],
] as const;

function Layout({ rapi }: { rapi: boolean }) {
  const palet = (y: number) => ([x, w, n, dx, dy]: readonly [number, string, number, number, number]) => (
    <g key={x} className="pindah" style={geser(rapi ? [0, 0] : titik(dx, dy))}>
      <Balok x={x} y={y} p={1} l={1} t={0.12} w={ABU} />
      {Array.from({ length: n }, (_, i) => <Balok key={i} x={x + 0.08} y={y + 0.08} z={0.12 + i * 0.56} p={0.84} l={0.84} t={0.54} w={w} />)}
    </g>
  );
  return (
    <svg viewBox="-236 -76 500 330" aria-hidden="true">
      <Lantai x={-1.2} y={0} p={8.2} l={5} w={ABU} />
      <Lantai x={-1.2} y={1.45} p={8.2} l={0.07} w={KUNING} />
      <Lantai x={-1.2} y={3.5} p={8.2} l={0.07} w={KUNING} />
      {BARIS_BELAKANG.map(palet(0.25))}
      <g className="pindah" style={geser(titik(rapi ? 4.3 : -0.15, 2.15))}><Forklift muat={rapi} /></g>
      {BARIS_DEPAN.map(palet(3.75))}
    </svg>
  );
}

/** Lembar data: geseran dan putaran saat terpisah, lalu panjang tiap baris yang belum seragam. */
const LEMBAR = [
  { x: -128, y: 22, putar: -7, baris: [0.9, 0.45, 0.75, 0.3, 0.6] },
  { x: 126, y: 30, putar: 6, baris: [0.5, 0.85, 0.35, 0.7, 0.4] },
  { x: 2, y: -24, putar: -1.5, baris: [0.7, 0.4, 0.95, 0.5, 0.8] },
];
const PEMANTAU = [[128, 92, KUNING, 40, 40], [322, 128, HIJAU, 470, 90], [212, 212, MERAH, 190, 300], [372, 226, LANGIT, 480, 280]] as const;

function Spreadsheet({ rapi }: { rapi: boolean }) {
  return (
    <svg viewBox="0 0 500 330" aria-hidden="true">
      {LEMBAR.map((l, i) => (
        <g key={i} className="pindah" style={{ transformOrigin: '250px 165px', ...geser(rapi ? [0, 0] : [l.x, l.y], rapi ? 0 : l.putar) }}>
          <g className="pindah" style={{ transformOrigin: '250px 165px', transform: `scale(${rapi ? 1 : 0.62})` }}>
            <rect x="80" y="40" width="340" height="250" rx="10" fill={PUTIH} stroke="#8692A8" />
            <path d="M80 78V50a10 10 0 0 1 10-10h320a10 10 0 0 1 10 10v28z" fill={HIJAU} />
            {[0, 1, 2, 3, 4].map((n) => (
              <g key={n}>
                <path d={`M80 ${120 + n * 42.5}H420`} stroke={ABU} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} className="baris-data" x={98 + k * 108} y={94 + n * 42.5} width="76" height="12" rx="3"
                    fill={k ? '#8692A8' : TINTA} style={{ transform: `scaleX(${rapi ? 1 : l.baris[(n + k * 2) % 5]})` }} />
                ))}
              </g>
            ))}
            <path d="M188 78V290M296 78V290" stroke={ABU} />
          </g>
        </g>
      ))}
      {PEMANTAU.map(([x, y, w, ax, ay]) => (
        <g key={w} className="pemantau" style={{ ...geser(rapi ? [x, y] : [ax, ay]), opacity: rapi ? 1 : 0 }}>
          <path d="M0 0 L26 10 L14.5 14.5 L10 26 Z" fill={w} stroke={TINTA} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}

function Satu({ k }: { k: SatuKasus }) {
  // Tanpa JavaScript gambar menampilkan keadaan sesudah. Dengan JavaScript, sekali berubah dari sebelum saat terlihat.
  const [rapi, setRapi] = useState(true);
  const gambar = useRef<HTMLElement>(null);
  const dipilih = useRef(false);
  useEffect(() => {
    const el = gambar.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return;
    setRapi(false);
    let tunda: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      tunda = setTimeout(() => dipilih.current || setRapi(true), 900);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(tunda);
    };
  }, []);
  const pilih = (nilai: boolean) => {
    dipilih.current = true;
    setRapi(nilai);
  };
  const p = konten.pekerjaan.find((x) => x.id === k.pekerjaan)!;
  return (
    <li className="kasus" data-cursor={p.perusahaanSingkat}>
      <div>
        <h3>{k.judul}</h3>
        <p className="keterangan-proyek">{p.jabatan}, {p.perusahaan}</p>
        <dl className="uraian">
          <div><dt>Masalah</dt><dd>{k.masalah}</dd></div>
          <div><dt>Tindakan</dt><dd>{k.tindakan}</dd></div>
          <div className="hasil"><dt>Hasil</dt><dd>{k.hasil}</dd></div>
        </dl>
      </div>
      <figure ref={gambar} className="gambar-kasus">
        {k.id === 'layout' ? <Layout rapi={rapi} /> : <Spreadsheet rapi={rapi} />}
        <figcaption className="pilihan">
          <button type="button" className="butuh-js" aria-pressed={!rapi} onClick={() => pilih(false)}>Sebelum<span className="layar-pembaca">, {k.judul}</span></button>
          <button type="button" className="butuh-js" aria-pressed={rapi} onClick={() => pilih(true)}>Sesudah<span className="layar-pembaca">, {k.judul}</span></button>
          <span className="redup">Ilustrasi</span>
        </figcaption>
      </figure>
    </li>
  );
}

export function Kasus() {
  return (
    <section id="kasus" className="lebar" aria-labelledby="judul-kasus">
      <h2 id="judul-kasus" className="judul">Masalah yang saya bereskan</h2>
      <ol className="daftar-kasus">{konten.kasus.map((k) => <Satu key={k.id} k={k} />)}</ol>
    </section>
  );
}
