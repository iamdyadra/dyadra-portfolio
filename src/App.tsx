import { useEffect, useRef, useState } from 'react';
import { Alur } from './Alur';
import { HIJAU, Kotak, KUNING, LANGIT, MERAH } from './Balok';
import { konten, type Catatan, type Pekerjaan } from './content';
import foto from './foto.jpg';
import { pasangPengikut } from './intro/ikuti';
import { pasangParalaks } from './paralaks';
import { putarLagi } from './intro/intro';
import { pasangSeret } from './intro/seret';
import { Kasus } from './Kasus';
import { Proyek } from './Proyek';
import { Kontak, tautanWhatsApp } from './Kontak';
import { CekStok } from './stok/CekStok';

const BAGIAN = [
  ['profil', 'Profil'],
  ['pengalaman', 'Pengalaman'],
  ['cek-stok', 'Cek stok'],
  ['proyek', 'Proyek'],
  ['kontak', 'Kontak'],
] as const;

export function App() {
  useEffect(pasangParalaks, []);
  return (
    <>
      <a className="lompat" href="#isi">Langsung ke isi</a>
      <Navigasi />
      <main id="isi">
        <Profil />
        <Alur />
        <div className="sela" aria-hidden="true"><Kotak w={KUNING} dalam={1.5} kelas="s1" /><Kotak w={MERAH} dalam={0.7} kelas="s2" /></div>
        <Pengalaman />
        <Kasus />
        <CekStok />
        <Proyek />
        <Kontak />
      </main>
      <footer className="lebar kaki">
        <p>{konten.nama.depan} {konten.nama.belakang}, {konten.kontak.lokasi}</p>
        <button type="button" className="tautan butuh-js" onClick={putarLagi}>Putar intro lagi</button>
      </footer>
    </>
  );
}

function Navigasi() {
  const [aktif, setAktif] = useState<string>('profil');
  useEffect(() => {
    let antre = 0;
    const cek = () => {
      antre = 0;
      const garis = innerHeight * 0.4;
      let kini: string = BAGIAN[0][0];
      for (const [id] of BAGIAN) if (document.getElementById(id)!.getBoundingClientRect().top <= garis) kini = id;
      // Bagian terakhir bisa lebih pendek dari layar.
      if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) kini = 'kontak';
      setAktif(kini);
    };
    const saatGulir = () => { antre ||= requestAnimationFrame(cek); };
    cek();
    addEventListener('scroll', saatGulir, { passive: true });
    addEventListener('resize', saatGulir);
    return () => {
      cancelAnimationFrame(antre);
      removeEventListener('scroll', saatGulir);
      removeEventListener('resize', saatGulir);
    };
  }, []);
  return (
    <nav className="navigasi" aria-label="Bagian halaman">
      <ul className="lebar">
        {BAGIAN.map(([id, nama]) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={aktif === id ? 'true' : undefined}>{nama}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Tiap huruf berdiri sendiri supaya bisa digeser. Pembaca layar membaca nama utuhnya. */
const Huruf = ({ teks }: { teks: string }) =>
  [...teks].map((h, i) => (h === ' ' ? ' ' : <span key={i} className="hn">{h}</span>));

function Profil() {
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const seret = pasangSeret(area.current!);
    const copot = pasangPengikut(area.current!, seret);
    return () => {
      copot();
      seret.copot();
    };
  }, []);
  const [kini, lalu] = konten.pekerjaan;
  return (
    <section id="profil" className="lebar profil" aria-labelledby="nama">
      <Kotak w={LANGIT} dalam={0.4} kelas="p1" />
      <Kotak w={MERAH} dalam={0.75} kelas="p2" />
      <Kotak w={HIJAU} dalam={1.1} kelas="p3" />
      <Kotak w={KUNING} dalam={1.7} kelas="p4" />
      <div ref={area} className="area-nama">
        <h1 id="nama">
          <span className="layar-pembaca">{konten.nama.depan} {konten.nama.belakang}</span>
          <span id="nama-depan" aria-hidden="true"><Huruf teks={konten.nama.depan} /></span>
          <span className="nama-belakang" aria-hidden="true"><Huruf teks={konten.nama.belakang} /></span>
        </h1>
        <p className="petunjuk redup butuh-js" aria-hidden="true"><span className="untuk-mouse">Coba tarik salah satu hurufnya.</span><span className="untuk-jari">Tahan satu huruf, lalu geser.</span></p>
      </div>
      <div className="pembuka">
        <img src={foto} width={152} height={202} alt={`Foto ${konten.nama.depan}`} />
        <div>
          <p className="ringkasan">{konten.ringkasan}</p>
          <dl className="tempat">
            <div><dt>Sekarang</dt><dd>{kini.jabatan}, {kini.perusahaan}</dd></div>
            <div><dt>Sebelumnya</dt><dd>{lalu.jabatan}, {lalu.perusahaan}</dd></div>
          </dl>
        </div>
        <div className="aksi">
          <a className="tombol utama" href={tautanWhatsApp} target="_blank" rel="noopener">Hubungi lewat WhatsApp</a>
          <a className="tombol" href="#pengalaman">Lihat pengalaman</a>
          <a className="tombol unduh-cv" href="./CV-Dyadra-Tsaafiek-Pindho-Resi.pdf" download>Unduh CV</a>
        </div>
      </div>
      <div className="tentang">
        <div>
          <h2>Tentang</h2>
          <p>{konten.tentang}</p>
        </div>
        <div>
          <h2>Kemampuan</h2>
          <dl className="kemampuan">
            {konten.kemampuan.map((k) => (
              <div key={k.kelompok}><dt>{k.kelompok}</dt><dd><ul>{k.isi.map((s) => <li key={s}>{s}</li>)}</ul></dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Pengalaman() {
  const jalur = useRef<HTMLDivElement>(null);
  const garis = useRef<HTMLSpanElement>(null);
  // Garis biru turun mengikuti scroll, gema dari garis cursor di intro.
  useEffect(() => {
    let antre = 0;
    const gerak = () => {
      antre = 0;
      const r = jalur.current!.getBoundingClientRect();
      const maju = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / r.height));
      garis.current!.style.transform = `scaleY(${maju})`;
    };
    const saatGulir = () => { antre ||= requestAnimationFrame(gerak); };
    gerak();
    const ro = new ResizeObserver(saatGulir);
    ro.observe(jalur.current!);
    addEventListener('scroll', saatGulir, { passive: true });
    return () => {
      cancelAnimationFrame(antre);
      ro.disconnect();
      removeEventListener('scroll', saatGulir);
    };
  }, []);
  return (
    <section id="pengalaman" className="lebar" aria-labelledby="judul-pengalaman">
      <h2 id="judul-pengalaman" className="judul">Pengalaman</h2>
      <div ref={jalur} className="linimasa">
        <span ref={garis} className="garis-gulir" aria-hidden="true" />
        <ol>{konten.pekerjaan.map((p) => <SatuPekerjaan key={p.id} p={p} />)}</ol>
      </div>
      <div className="catatan">
        <Kelompok judul="Pelatihan" isi={konten.pelatihan} />
        <Kelompok judul="Pendidikan" isi={konten.pendidikan} />
        <Kelompok judul="Organisasi" isi={konten.organisasi} />
      </div>
    </section>
  );
}

function SatuPekerjaan({ p }: { p: Pekerjaan }) {
  const [buka, setBuka] = useState(false);
  const id = `poin-${p.id}`;
  return (
    <li className="pekerjaan" data-cursor={p.perusahaanSingkat}>
      <div>
        <h3>{p.jabatan}</h3>
        <p>{p.perusahaan}, {p.kota}</p>
        <p className="periode">{p.mulai} sampai {p.selesai}</p>
      </div>
      <div>
        <ul className="poin">{p.poin.slice(0, 2).map((t) => <li key={t}>{t}</li>)}</ul>
        <div id={id} className={buka ? 'poin-lain buka' : 'poin-lain'}>
          <ul className="poin">{p.poin.slice(2).map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <button type="button" className="tautan tombol-poin" aria-expanded={buka} aria-controls={id} onClick={() => setBuka(!buka)}>
          {buka ? 'Tampilkan lebih sedikit' : `Lihat ${p.poin.length - 2} poin lagi`}
          <span className="layar-pembaca"> untuk {p.jabatan}</span>
        </button>
      </div>
    </li>
  );
}

function Kelompok({ judul, isi }: { judul: string; isi: Catatan[] }) {
  return (
    <div>
      <h3>{judul}</h3>
      <ul>
        {isi.map((c) => (
          <li key={c.judul}>
            <strong>{c.judul}</strong>
            <span>{c.rincian}</span>
            <span>{c.periode}</span>
            {c.keterangan ? <span>{c.keterangan}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
