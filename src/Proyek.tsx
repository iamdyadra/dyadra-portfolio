import { konten } from './content';
import laporan from './proyek-laporan.jpg';

/** Satu baris dari gambar laporan (ITM001, Kursi Kantor). Ganti bersamaan dengan gambarnya. */
const HITUNGAN = [
  ['Stok awal', '10'],
  ['Masuk', '+15'],
  ['Keluar', '−6'],
  ['Koreksi', '−2'],
  ['Stok akhir', '17'],
] as const;

const TautanKode = ({ url, nama }: { url: string; nama: string }) => (
  <a className="tautan-kode" href={url} target="_blank" rel="noopener">
    Lihat kode di GitHub<span className="layar-pembaca">, {nama}</span>
  </a>
);

export function Proyek() {
  const [utama, ...lain] = konten.proyek;
  return (
    <section id="proyek" className="lebar" aria-labelledby="judul-proyek" data-cursor="Proyek">
      <h2 id="judul-proyek" className="judul">Proyek</h2>
      <div className="proyek-utama">
        <div>
          <h3>{utama.nama}</h3>
          <p className="keterangan-proyek">{utama.jenis}, {utama.teknologi}</p>
          <p>{utama.isi}</p>
          <ul className="poin">{utama.poin?.map((t) => <li key={t}>{t}</li>)}</ul>
          <TautanKode url={utama.kode} nama={utama.nama} />
        </div>
        <figure className="layar-proyek">
          <img src={laporan} width={1200} height={760} loading="lazy" alt="Halaman laporan stok: stok awal, masuk, keluar, koreksi, dan stok akhir tiap barang" />
          <figcaption>
            <span className="redup">Contoh hitungan Kursi Kantor di laporan, memakai data contoh</span>
            <dl className="hitungan">{HITUNGAN.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
          </figcaption>
        </figure>
      </div>
      <ul className="proyek-lain">
        {lain.map((p) => (
          <li key={p.nama}>
            <h3>{p.nama}</h3>
            <p className="keterangan-proyek">{p.jenis}, {p.teknologi}</p>
            <p>{p.isi}</p>
            <TautanKode url={p.kode} nama={p.nama} />
          </li>
        ))}
      </ul>
      <a className="tombol" href={konten.github} target="_blank" rel="noopener">Profil GitHub Dyadra</a>
    </section>
  );
}
