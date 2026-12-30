/** Semua hitungan cek stok. Tanpa impor supaya bisa dites langsung dengan Node. */

export type Barang = {
  id: string;
  kode: string;
  nama: string;
  sistem: number;
  fisik: number;
  keluar30: number;
};
export type Batas = { cepat: number; sedang: number };
export type Laju = 'Cepat' | 'Sedang' | 'Lambat';

export const ANGKA_MAKS = 999_999_999;
export const BATAS_AWAL: Batas = { cepat: 30, sedang: 90 };

export const DATA_CONTOH: Barang[] = [
  { id: 'contoh-1', kode: 'BRG-001', nama: 'Baut M8 x 30', sistem: 1200, fisik: 1200, keluar30: 1500 },
  { id: 'contoh-2', kode: 'BRG-002', nama: 'Bearing 6204', sistem: 320, fisik: 317, keluar30: 160 },
  { id: 'contoh-3', kode: 'BRG-003', nama: 'Kardus ukuran L', sistem: 450, fisik: 452, keluar30: 900 },
  { id: 'contoh-4', kode: 'BRG-004', nama: 'Oli hidrolik 20 L', sistem: 36, fisik: 36, keluar30: 6 },
  { id: 'contoh-5', kode: 'BRG-005', nama: 'Sarung tangan kerja', sistem: 240, fisik: 240, keluar30: 0 },
];
export const adaContoh = (d: Barang[]) => d.some((b) => b.id.startsWith('contoh-'));

export const selisih = (b: Pick<Barang, 'fisik' | 'sistem'>) => b.fisik - b.sistem;

export function teksSelisih(n: number) {
  if (n === 0) return 'Cocok';
  return n < 0 ? `Kurang ${formatAngka(-n)}` : `Lebih ${formatAngka(n)}`;
}

/** Persen barang yang cocok, atau null kalau daftar kosong. */
export function akurasi(d: Barang[]): number | null {
  if (d.length === 0) return null;
  return (d.filter((b) => selisih(b) === 0).length / d.length) * 100;
}

/** Dibulatkan ke bawah satu desimal, jadi 100% hanya muncul kalau semua barang cocok. */
export function teksPersen(p: number | null) {
  if (p === null) return '-';
  return `${formatDesimal(Math.floor(p * 10 + 1e-9) / 10)}%`;
}

/** Hari persediaan, atau null kalau tidak ada barang keluar (tidak dibagi nol). */
export function hariPersediaan(b: Pick<Barang, 'fisik' | 'keluar30'>): number | null {
  if (b.keluar30 <= 0) return null;
  return (b.fisik * 30) / b.keluar30;
}

export function laju(hari: number | null, batas: Batas): Laju {
  if (hari === null) return 'Lambat';
  if (hari <= batas.cepat) return 'Cepat';
  return hari <= batas.sedang ? 'Sedang' : 'Lambat';
}

export function teksHari(hari: number | null) {
  if (hari === null) return 'Tidak ada barang keluar';
  if (hari > 0 && hari < 0.1) return 'Kurang dari 0,1 hari';
  return `${formatDesimal(hari >= 100 ? Math.round(hari) : Math.round(hari * 10) / 10)} hari`;
}

export function formatAngka(n: number) {
  const s = Math.abs(Math.trunc(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return n < 0 ? `-${s}` : s;
}
function formatDesimal(n: number) {
  const bulat = Math.trunc(n);
  const des = Math.round((n - bulat) * 10);
  return des ? `${formatAngka(bulat)},${des}` : formatAngka(bulat);
}

export type HasilAngka = { ok: true; nilai: number } | { ok: false; pesan: string };

/** Baca angka yang diketik. Titik pemisah ribuan boleh, minus dan desimal ditolak dengan alasan. */
export function bacaAngka(teks: string): HasilAngka {
  const t = teks.trim();
  if (t === '') return { ok: false, pesan: 'Isi dengan angka, minimal 0.' };
  if (/^[-\u2212]/.test(t)) return { ok: false, pesan: 'Angka tidak boleh negatif.' };
  const polos = /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  if (/^\d+[.,]\d+$/.test(polos)) return { ok: false, pesan: 'Pakai angka bulat.' };
  if (!/^\d+$/.test(polos)) return { ok: false, pesan: 'Isi dengan angka saja.' };
  const nilai = Number(polos);
  if (nilai > ANGKA_MAKS) return { ok: false, pesan: `Paling besar ${formatAngka(ANGKA_MAKS)}.` };
  return { ok: true, nilai };
}

export function bacaBatas(cepat: string, sedang: string): { ok: true; nilai: Batas } | { ok: false; pesan: string } {
  const c = bacaAngka(cepat);
  const s = bacaAngka(sedang);
  if (!c.ok) return { ok: false, pesan: `Batas Cepat: ${c.pesan}` };
  if (!s.ok) return { ok: false, pesan: `Batas Sedang: ${s.pesan}` };
  if (s.nilai <= c.nilai) return { ok: false, pesan: 'Batas Sedang harus lebih besar dari batas Cepat.' };
  return { ok: true, nilai: { cepat: c.nilai, sedang: s.nilai } };
}

export type Isian = Record<'kode' | 'nama' | 'sistem' | 'fisik' | 'keluar30', string>;
export type GalatIsian = Partial<Record<keyof Isian, string>>;

export function periksaIsian(isi: Isian, daftar: Barang[], id: string): { barang: Barang } | { galat: GalatIsian } {
  const galat: GalatIsian = {};
  const kode = isi.kode.trim();
  const nama = isi.nama.trim();
  if (!kode) galat.kode = 'Isi kode barang.';
  else if (daftar.some((b) => b.id !== id && b.kode.toLowerCase() === kode.toLowerCase())) galat.kode = 'Kode ini sudah dipakai.';
  if (!nama) galat.nama = 'Isi nama barang.';
  const angka = { sistem: 0, fisik: 0, keluar30: 0 };
  (['sistem', 'fisik', 'keluar30'] as const).forEach((k) => {
    const h = bacaAngka(isi[k]);
    if (h.ok) angka[k] = h.nilai;
    else galat[k] = h.pesan;
  });
  return Object.keys(galat).length ? { galat } : { barang: { id, kode, nama, ...angka } };
}

/** Titik koma supaya langsung terpisah per kolom di Excel berbahasa Indonesia. */
export function keCsv(d: Barang[], batas: Batas) {
  const sel = (v: string | number) => {
    let s = String(v);
    // Cegah isi sel dibaca sebagai rumus oleh aplikasi spreadsheet.
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const kepala = ['Kode', 'Nama', 'Stok sistem', 'Stok fisik', 'Selisih', 'Status', 'Keluar 30 hari', 'Hari persediaan', 'Pergerakan'];
  const baris = d.map((b) => {
    const h = hariPersediaan(b);
    const n = selisih(b);
    return [
      b.kode, b.nama, b.sistem, b.fisik, n, n === 0 ? 'Cocok' : n < 0 ? 'Kurang' : 'Lebih',
      b.keluar30, h === null ? '' : (Math.round(h * 10) / 10).toString().replace('.', ','), laju(h, batas),
    ];
  });
  return '\uFEFF' + [kepala, ...baris].map((r) => r.map(sel).join(';')).join('\r\n') + '\r\n';
}

/** Data dari penyimpanan bisa rusak. Terima hanya bentuk yang benar. */
export function bacaSimpanan(teks: string | null): { barang: Barang[]; batas: Batas } | null {
  if (!teks) return null;
  try {
    const d = JSON.parse(teks);
    const angka = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= ANGKA_MAKS;
    if (!Array.isArray(d?.barang)) return null;
    const barang = (d.barang as Barang[]).filter(
      (b) =>
        b && typeof b.id === 'string' && typeof b.kode === 'string' && typeof b.nama === 'string' &&
        angka(b.sistem) && angka(b.fisik) && angka(b.keluar30),
    );
    const batas = angka(d.batas?.cepat) && angka(d.batas?.sedang) && d.batas.sedang > d.batas.cepat ? d.batas : BATAS_AWAL;
    return { barang, batas };
  } catch {
    return null;
  }
}
