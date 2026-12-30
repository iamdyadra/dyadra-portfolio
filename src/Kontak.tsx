import { useEffect, useRef, useState } from 'react';
import { HIJAU, Kotak, LANGIT } from './Balok';
import { konten } from './content';
import { salin } from './salin';

const { whatsapp, email, linkedin, lokasi } = konten.kontak;
export const tautanWhatsApp = `https://wa.me/${whatsapp.nomor}?text=${encodeURIComponent(whatsapp.pesan)}`;

const BARIS = [
  { nama: 'WhatsApp', tampil: whatsapp.tampil, href: tautanWhatsApp, isi: `+${whatsapp.nomor}`, luar: true },
  { nama: 'Email', tampil: email, href: `mailto:${email}`, isi: email, luar: false },
  { nama: 'LinkedIn', tampil: linkedin.tampil, href: linkedin.url, isi: linkedin.url, luar: true },
];

export function Kontak() {
  const [status, setStatus] = useState<{ nama: string; ok: boolean } | null>(null);
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(jeda.current), []);
  const saatSalin = async (nama: string, isi: string) => {
    setStatus({ nama, ok: await salin(isi) });
    clearTimeout(jeda.current);
    jeda.current = setTimeout(() => setStatus(null), 2500);
  };
  return (
    <section id="kontak" data-cursor="Halo" className="lebar" aria-labelledby="judul-kontak">
      <Kotak w={LANGIT} dalam={0.5} kelas="k1" />
      <Kotak w={HIJAU} dalam={1} kelas="k2" />
      <h2 id="judul-kontak" className="judul">Hubungi {konten.nama.depan}</h2>
      <ul className="kontak">
        {BARIS.map((b) => (
          <li key={b.nama}>
            <a href={b.href} {...(b.luar ? { target: '_blank', rel: 'noopener' } : {})}>
              <strong>{b.nama}</strong>
              <span>{b.tampil}</span>
            </a>
            <button type="button" className="tombol kecil butuh-js" aria-label={`Salin ${b.nama}`} onClick={() => saatSalin(b.nama, b.isi)}>
              {status?.nama === b.nama ? (status.ok ? 'Tersalin' : 'Gagal') : 'Salin'}
            </button>
          </li>
        ))}
      </ul>
      <p className="redup">{lokasi}</p>
      <p role="status" className={status && !status.ok ? 'redup' : 'layar-pembaca'}>
        {status ? (status.ok ? `${status.nama} tersalin.` : 'Browser menolak menyalin. Pilih teksnya lalu salin manual.') : ''}
      </p>
    </section>
  );
}
