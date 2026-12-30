import { useEffect, useRef, useState, type FormEvent } from 'react';
import { salin } from '../salin';
import {
  adaContoh, akurasi, ANGKA_MAKS, bacaAngka, bacaBatas, bacaSimpanan, BATAS_AWAL, DATA_CONTOH, formatAngka, hariPersediaan,
  keCsv, laju, periksaIsian, selisih, teksHari, teksPersen, teksSelisih, type Barang, type Batas, type GalatIsian, type Isian,
} from './hitung';

const KUNCI = 'dyadra:stok';
type Isi = { barang: Barang[]; batas: Batas };
const AWAL: Isi = { barang: DATA_CONTOH, batas: BATAS_AWAL };

export function CekStok() {
  const [isi, setIsi] = useState<Isi>(AWAL);
  const [siap, setSiap] = useState(false);
  const [bingkai, setBingkai] = useState(false);
  const [sunting, setSunting] = useState<Barang | 'baru' | null>(null);
  const [pesan, setPesan] = useState<{ teks: string; urung?: Isi } | null>(null);
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Data tersimpan dibaca setelah tampil, karena isi halaman awal dibuat tanpa browser.
  useEffect(() => {
    try {
      const s = bacaSimpanan(localStorage.getItem(KUNCI));
      if (s) setIsi(s);
    } catch { /* penyimpanan diblokir: pakai data contoh */ }
    setBingkai(window.self !== window.top);
    setSiap(true);
    return () => clearTimeout(jeda.current);
  }, []);
  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(KUNCI, JSON.stringify(isi));
    } catch { /* tetap jalan tanpa disimpan */ }
  }, [isi, siap]);

  const kabari = (teks: string, urung?: Isi) => {
    setPesan({ teks, urung });
    clearTimeout(jeda.current);
    jeda.current = setTimeout(() => setPesan(null), urung ? 8000 : 3000);
  };
  const { barang, batas } = isi;
  const ubahFisik = (id: string, fisik: number) =>
    setIsi((s) => ({ ...s, barang: s.barang.map((b) => (b.id === id ? { ...b, fisik } : b)) }));
  const simpan = (b: Barang) => {
    const ada = barang.some((x) => x.id === b.id);
    setIsi({ ...isi, barang: ada ? barang.map((x) => (x.id === b.id ? b : x)) : [...barang, b] });
    setSunting(null);
    kabari(ada ? 'Perubahan disimpan.' : `${b.nama} ditambahkan.`);
  };
  const hapus = (b: Barang) => {
    setIsi({ ...isi, barang: barang.filter((x) => x.id !== b.id) });
    setSunting(null);
    kabari(`${b.nama} dihapus.`, isi);
  };
  const kembalikan = () => {
    setIsi(AWAL);
    kabari('Data contoh dikembalikan.', isi);
  };
  const unduh = () => {
    const url = URL.createObjectURL(new Blob([keCsv(barang, batas)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cek-stok.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    kabari('CSV diunduh.');
  };
  const salinCsv = async () => kabari((await salin(keCsv(barang, batas).slice(1))) ? 'CSV disalin.' : 'Browser menolak menyalin.');

  const cocok = barang.filter((b) => selisih(b) === 0).length;
  return (
    <section id="cek-stok" data-cursor="Stock card" className="lebar" aria-labelledby="judul-stok">
      <h2 id="judul-stok" className="judul">Cek stok</h2>
      <div className="stok-atas">
        <p>Coba cara Dyadra mencocokkan stok. Ubah stok fisik, selisih dan akurasinya langsung dihitung. Datanya hanya tersimpan di browser ini.</p>
        <div className="akurasi">
          {barang.length ? (
            <div className="akurasi-rak" aria-hidden="true">{barang.map((b) => <i key={b.id} className={selisih(b) ? 'beda' : undefined} />)}</div>
          ) : null}
        <p aria-live="polite">
          <strong>{teksPersen(akurasi(barang))}</strong>
          <span>{barang.length ? `Akurasi stok, ${cocok} dari ${barang.length} barang cocok` : 'Akurasi stok, belum ada barang'}</span>
        </p>
        </div>
      </div>
      {adaContoh(barang) ? <p className="redup">Data contoh, bukan data perusahaan</p> : null}

      {barang.length ? (
        <>
          <div className="kepala-stok" aria-hidden="true">
            <span>Barang</span><span className="angka">Stok sistem</span><span>Stok fisik</span><span>Selisih</span>
            <span className="angka">Keluar 30 hari</span><span>Hari persediaan</span><span />
          </div>
          <ul className="daftar-stok">
            {barang.map((b) => (
              <BarisBarang key={b.id} b={b} batas={batas} ubahFisik={(n) => ubahFisik(b.id, n)} sunting={() => setSunting(b)} />
            ))}
          </ul>
        </>
      ) : (
        <div className="kosong">
          <h3>Belum ada barang</h3>
          <p>Tambah barang pertama untuk mulai menghitung selisih dan hari persediaan.</p>
        </div>
      )}

      <div className="aksi">
        <button type="button" className="tombol utama" onClick={() => setSunting('baru')}>Tambah barang</button>
        {bingkai
          ? <button type="button" className="tombol" disabled={!barang.length} onClick={salinCsv}>Salin CSV</button>
          : <button type="button" className="tombol" disabled={!barang.length} onClick={unduh}>Unduh CSV</button>}
        <button type="button" className="tombol" onClick={kembalikan}>Kembalikan data contoh</button>
      </div>
      <AturBatas key={`${batas.cepat}-${batas.sedang}`} batas={batas} simpan={(b) => setIsi({ ...isi, batas: b })} />

      <div className={pesan ? 'kabar tampak' : 'kabar'} role="status">
        {pesan ? (
          <>
            <span>{pesan.teks}</span>
            {pesan.urung ? <button type="button" onClick={() => { setIsi(pesan.urung!); setPesan(null); }}>Urungkan</button> : null}
          </>
        ) : null}
      </div>
      {sunting ? (
        <Formulir barang={sunting === 'baru' ? null : sunting} daftar={barang} simpan={simpan} hapus={hapus} tutup={() => setSunting(null)} />
      ) : null}
    </section>
  );
}

function BarisBarang({ b, batas, ubahFisik, sunting }: { b: Barang; batas: Batas; ubahFisik: (n: number) => void; sunting: () => void }) {
  const [ketik, setKetik] = useState<string | null>(null);
  const hasil = ketik === null ? null : bacaAngka(ketik);
  const galat = hasil && !hasil.ok ? hasil.pesan : null;
  const n = selisih(b);
  const hari = hariPersediaan(b);
  const tambah = (d: number) => { setKetik(null); ubahFisik(b.fisik + d); };
  return (
    <li className="baris-stok">
      <div className="barang"><strong>{b.nama}</strong><span>{b.kode}</span></div>
      <div className="angka"><span className="label">Stok sistem</span>{formatAngka(b.sistem)}</div>
      <div className="fisik">
        <span className="label">Stok fisik</span>
        <div className="langkah">
          <button type="button" aria-label={`Kurangi stok fisik ${b.nama}`} disabled={b.fisik <= 0} onClick={() => tambah(-1)}><Ikon d="M5 12h14" /></button>
          <input
            inputMode="numeric"
            aria-label={`Stok fisik ${b.nama}`}
            aria-invalid={galat ? true : undefined}
            aria-describedby={galat ? `galat-${b.id}` : undefined}
            value={ketik ?? formatAngka(b.fisik)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setKetik(e.target.value);
              const h = bacaAngka(e.target.value);
              if (h.ok) ubahFisik(h.nilai);
            }}
            onBlur={() => setKetik(null)}
          />
          <button type="button" aria-label={`Tambah stok fisik ${b.nama}`} disabled={b.fisik >= ANGKA_MAKS} onClick={() => tambah(1)}><Ikon d="M5 12h14M12 5v14" /></button>
        </div>
        {galat ? <p id={`galat-${b.id}`} className="galat" role="alert">{galat}</p> : null}
      </div>
      <div className={n === 0 ? 'selisih' : 'selisih beda'}>
        <span className="label">Selisih</span>
        <span className="nilai"><Ikon d={n === 0 ? 'M5 12.5l4.5 4.5L19 7.5' : n < 0 ? 'M12 5v14M6 13l6 6 6-6' : 'M12 19V5M6 11l6-6 6 6'} />{teksSelisih(n)}</span>
      </div>
      <div className="angka"><span className="label">Keluar 30 hari</span>{formatAngka(b.keluar30)}</div>
      <div className="hari"><span className="label">Hari persediaan</span><span><strong>{laju(hari, batas)}</strong><span>{teksHari(hari)}</span></span></div>
      <button type="button" className="tautan ubah" onClick={sunting}>Ubah<span className="layar-pembaca"> {b.nama}</span></button>
    </li>
  );
}

const Ikon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

function AturBatas({ batas, simpan }: { batas: Batas; simpan: (b: Batas) => void }) {
  const [cepat, setCepat] = useState(String(batas.cepat));
  const [sedang, setSedang] = useState(String(batas.sedang));
  const hasil = bacaBatas(cepat, sedang);
  const kirim = () => {
    if (hasil.ok && (hasil.nilai.cepat !== batas.cepat || hasil.nilai.sedang !== batas.sedang)) simpan(hasil.nilai);
  };
  return (
    <form className="batas" onSubmit={(e) => { e.preventDefault(); kirim(); }}>
      <h3>Batas pergerakan</h3>
      <div className="batas-isi">
        <label>Cepat, sampai<span><input id="batas-cepat" inputMode="numeric" value={cepat} onChange={(e) => setCepat(e.target.value)} onBlur={kirim} aria-invalid={!hasil.ok || undefined} aria-describedby="ket-batas" /> hari</span></label>
        <label>Sedang, sampai<span><input id="batas-sedang" inputMode="numeric" value={sedang} onChange={(e) => setSedang(e.target.value)} onBlur={kirim} aria-invalid={!hasil.ok || undefined} aria-describedby="ket-batas" /> hari</span></label>
      </div>
      <p id="ket-batas" className={hasil.ok ? 'redup' : 'galat'} role={hasil.ok ? undefined : 'alert'}>
        {hasil.ok ? 'Di atas batas Sedang, atau tidak ada barang keluar, dihitung Lambat. Tiap perusahaan memakai batas berbeda.' : hasil.pesan}
      </p>
    </form>
  );
}

const KOLOM: { k: keyof Isian; label: string }[] = [
  { k: 'kode', label: 'Kode' },
  { k: 'nama', label: 'Nama barang' },
  { k: 'sistem', label: 'Stok sistem' },
  { k: 'fisik', label: 'Stok fisik' },
  { k: 'keluar30', label: 'Keluar 30 hari terakhir' },
];

function Formulir({ barang, daftar, simpan, hapus, tutup }: {
  barang: Barang | null; daftar: Barang[]; simpan: (b: Barang) => void; hapus: (b: Barang) => void; tutup: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isi, setIsi] = useState<Isian>({
    kode: barang?.kode ?? '', nama: barang?.nama ?? '', sistem: barang ? String(barang.sistem) : '',
    fisik: barang ? String(barang.fisik) : '', keluar30: barang ? String(barang.keluar30) : '',
  });
  const [galat, setGalat] = useState<GalatIsian>({});
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  const kirim = (e: FormEvent) => {
    e.preventDefault();
    const h = periksaIsian(isi, daftar, barang?.id ?? `b-${Date.now().toString(36)}`);
    if ('barang' in h) return simpan(h.barang);
    setGalat(h.galat);
    const pertama = KOLOM.find(({ k }) => h.galat[k])!.k;
    document.getElementById(`isian-${pertama}`)?.focus();
  };
  return (
    <dialog ref={dialog} aria-labelledby="judul-formulir" onCancel={(e) => { e.preventDefault(); tutup(); }}>
      <form onSubmit={kirim} noValidate>
        <h3 id="judul-formulir">{barang ? 'Ubah barang' : 'Tambah barang'}</h3>
        {KOLOM.map(({ k, label }) => (
          <div key={k} className="isian">
            <label htmlFor={`isian-${k}`}>{label}</label>
            <input
              id={`isian-${k}`}
              autoComplete="off"
              inputMode={k === 'kode' || k === 'nama' ? 'text' : 'numeric'}
              maxLength={k === 'kode' || k === 'nama' ? 60 : 16}
              value={isi[k]}
              aria-invalid={galat[k] ? true : undefined}
              aria-describedby={galat[k] ? `galat-isian-${k}` : undefined}
              onChange={(e) => { setIsi({ ...isi, [k]: e.target.value }); setGalat({ ...galat, [k]: undefined }); }}
            />
            {galat[k] ? <p id={`galat-isian-${k}`} className="galat">{galat[k]}</p> : null}
          </div>
        ))}
        <div className="aksi">
          <button type="submit" className="tombol utama">Simpan</button>
          <button type="button" className="tombol" onClick={tutup}>Batal</button>
          {barang ? <button type="button" className="tautan" onClick={() => hapus(barang)}>Hapus barang</button> : null}
        </div>
      </form>
    </dialog>
  );
}
