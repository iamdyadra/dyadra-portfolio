/**
 * SEMUA ISI PORTFOLIO ADA DI FILE INI.
 * Ubah teksnya di sini, seluruh halaman ikut berubah. Jangan hapus tanda kutip dan koma.
 * Kalau urutan poin pekerjaan diubah, cek juga nomor poin di bagian alur.
 */

export type Pekerjaan = {
  id: string;
  jabatan: string;
  perusahaan: string;
  /** Nama pendek untuk ringkasan di bagian Profil. */
  perusahaanSingkat: string;
  kota: string;
  mulai: string;
  selesai: string;
  poin: string[];
};

export type Catatan = {
  judul: string;
  rincian: string;
  periode: string;
  keterangan?: string;
};

/** Satu langkah di denah gudang. poin menunjuk ke poin pekerjaan yang sudah ada: [id pekerjaan, nomor poin mulai 0]. */
export type Langkah = { id: 'terima' | 'simpan' | 'cocokkan' | 'kirim'; nama: string; poin: [string, number][] };

/** Kasus kerja nyata. pekerjaan menunjuk ke id pekerjaan. Jangan menambah angka yang tidak ada catatannya. */
export type Kasus = { id: 'layout' | 'spreadsheet'; pekerjaan: string; judul: string; masalah: string; tindakan: string; hasil: string };

export type Proyek = {
  nama: string;
  /** Jenis pengerjaan, misalnya proyek belajar atau tugas kelompok. */
  jenis: string;
  teknologi: string;
  isi: string;
  poin?: string[];
  kode: string;
};

export type Konten = {
  situs: { judul: string; deskripsi: string; alamat: string };
  nama: { depan: string; belakang: string };
  ringkasan: string;
  tentang: string;
  kemampuan: { kelompok: string; isi: string[] }[];
  alur: Langkah[];
  pekerjaan: Pekerjaan[];
  kasus: Kasus[];
  pelatihan: Catatan[];
  pendidikan: Catatan[];
  organisasi: Catatan[];
  /** Yang pertama tampil besar dengan gambar. Hanya repo publik. */
  proyek: Proyek[];
  github: string;
  kontak: {
    lokasi: string;
    whatsapp: { nomor: string; tampil: string; pesan: string };
    email: string;
    linkedin: { url: string; tampil: string };
  };
};

export const konten: Konten = {
  situs: {
    judul: 'Dyadra Tsaafiek Pindho Resi, inventory control dan gudang',
    deskripsi:
      'Portfolio Dyadra Tsaafiek Pindho Resi: inventory control dan operasional gudang di Tangerang. Pengalaman kerja, alat cek stok, dan kontak.',
    // Isi dengan alamat situs setelah online, misalnya 'https://contoh.com'. Dipakai untuk gambar pratinjau tautan.
    alamat: 'https://dyadra.vercel.app',
  },
  nama: { depan: 'Dyadra', belakang: 'Tsaafiek Pindho Resi' },
  ringkasan: 'Inventory control dan operasional gudang, Tangerang.',
  tentang:
    'Berpengalaman lebih dari 3 tahun di inventory control dan gudang. Terbiasa memakai SAP, warehouse management system, dan Microsoft Office. Tertarik pada peran inventory control, logistik, produksi, supply chain, dan PPIC.',
  kemampuan: [
    { kelompok: 'Sistem', isi: ['SAP', 'L-Macs', 'WMS/ERP', 'Microsoft Office'] },
    {
      kelompok: 'Operasional',
      isi: ['Supply chain', 'Forklift diesel', 'Reach truck', 'Koordinasi tim'],
    },
  ],
  alur: [
    { id: 'terima', nama: 'Penerimaan', poin: [['zyrexindo', 1], ['sinar-metrindo', 4]] },
    { id: 'simpan', nama: 'Penyimpanan', poin: [['sinar-metrindo', 3], ['mitsuba', 4]] },
    { id: 'cocokkan', nama: 'Pencocokan stok', poin: [['mitsuba', 0], ['zyrexindo', 0]] },
    { id: 'kirim', nama: 'Pengiriman', poin: [['zyrexindo', 2], ['sinar-metrindo', 4]] },
  ],
  // Terbaru di atas.
  pekerjaan: [
    {
      id: 'zyrexindo',
      jabatan: 'Admin Inventory CS (Luar Kota)',
      perusahaan: 'PT Zyrexindo Mandiri Buana',
      perusahaanSingkat: 'Zyrexindo',
      kota: 'Jakarta',
      mulai: 'Oktober 2025',
      selesai: 'sekarang',
      poin: [
        'Menjaga akurasi stok antara sistem dan kondisi fisik.',
        'Mencatat barang masuk dan keluar serta memantau ketersediaan stok.',
        'Mengoordinasikan pengiriman luar kota beserta dokumen pengiriman dan penerimaannya.',
        'Mendukung tim Customer Service soal status stok, distribusi, dan permintaan pelanggan.',
        'Membuat laporan stok dan aktivitas inventaris berkala untuk manajemen.',
        'Berkoordinasi dengan tim gudang, logistik, dan operasional.',
      ],
    },
    {
      id: 'mitsuba',
      jabatan: 'Senior Inventory Control',
      perusahaan: 'PT Mitsuba Indonesia',
      perusahaanSingkat: 'Mitsuba',
      kota: 'Tangerang',
      mulai: 'Desember 2022',
      selesai: 'Desember 2024',
      poin: [
        'Mencocokkan stok fisik gudang dengan stock card dan ERP.',
        'Menganalisis barang fast moving dan slow moving.',
        'Mencatat inventaris di WMS dan menyusun laporan pergerakan barang.',
        'Memperbarui data inventaris di ERP/SAP.',
        'Bekerja sama dengan tim logistik untuk penerimaan, penyimpanan, dan pengeluaran barang.',
      ],
    },
    {
      id: 'sinar-metrindo',
      jabatan: 'Leader Warehouse',
      perusahaan: 'PT Sinar Metrindo Perkasa',
      perusahaanSingkat: 'Sinar Metrindo',
      kota: 'Tangerang',
      mulai: 'September 2021',
      selesai: 'November 2022',
      poin: [
        'Membagi tugas harian dan memberi arahan kepada staf gudang.',
        'Membuat laporan aktivitas gudang harian, mingguan, dan bulanan.',
        'Menjaga aktivitas gudang tetap lancar, aman, dan efisien.',
        'Memastikan penempatan barang sesuai layout dan aturan penyimpanan.',
        'Memastikan pengiriman dan penerimaan sesuai jadwal.',
      ],
    },
  ],
  kasus: [
    {
      id: 'layout',
      pekerjaan: 'mitsuba',
      judul: 'Menata ulang layout raw material',
      masalah: 'Layout raw material untuk produksi belum tertata, sehingga barang sulit diambil dan dihitung.',
      tindakan: 'Mengatur ulang penempatan barang serapi mungkin, dengan akses forklift sebagai acuan.',
      hasil: 'Forklift lebih mudah mengambil barang, dan stock opname jadi lebih mudah.',
    },
    {
      id: 'spreadsheet',
      pekerjaan: 'zyrexindo',
      judul: 'Memindahkan input Excel ke spreadsheet bersama',
      masalah: 'Data masih diinput manual di Excel.',
      tindakan: 'Memindahkan input ke spreadsheet online, lalu merapikan datanya.',
      hasil: 'Tim bisa memantau data yang sama lewat satu tautan.',
    },
  ],
  pelatihan: [
    {
      judul: 'Pelatihan forklift',
      rincian: 'PT Mitsuba Indonesia',
      periode: 'Juni 2023',
      keterangan: 'Prosedur pengoperasian sesuai standar K3.',
    },
  ],
  pendidikan: [
    {
      judul: 'SMKN 1 Kab. Tangerang',
      rincian: 'Teknik Komputer dan Jaringan',
      periode: '2017 sampai 2020',
      keterangan: 'Ketua jurusan.',
    },
  ],
  organisasi: [
    { judul: "Nafi'i Society", rincian: 'Anggota', periode: 'Juli 2018 sampai sekarang' },
    {
      judul: 'Resimen SMKN 1 Kab. Tangerang',
      rincian: 'Anggota',
      periode: 'September 2017 sampai Maret 2019',
    },
  ],
  proyek: [
    {
      nama: 'Sistem pengadaan koperasi',
      jenis: 'Proyek belajar',
      teknologi: 'PHP, MySQL',
      isi: 'Aplikasi web untuk mencatat barang, stok, dan transaksi pengadaan di koperasi pegawai. Setiap perubahan stok tercatat bersama waktu dan petugasnya.',
      poin: [
        'Barang masuk dicatat dengan jumlah dan nomor surat jalan.',
        'Hasil hitung fisik dibandingkan dengan stok sistem, lalu selisihnya dicatat sebagai koreksi.',
        'Laporan stok per periode bisa dicetak atau diunduh sebagai CSV.',
      ],
      kode: 'https://github.com/iamdyadra/procurement-system',
    },
    {
      nama: 'Verifikasi klaim perbaikan kendaraan',
      jenis: 'Purwarupa',
      teknologi: 'PHP, MySQL, Solidity',
      isi: 'Melacak tiap part dari disetujui, dipesan, dikirim, diterima, sampai terpasang. Tagihan ke asuransi ditolak kalau ada part yang jejaknya belum lengkap.',
      kode: 'https://github.com/iamdyadra/verifikasi-klaim',
    },
    {
      nama: 'Data pasien',
      jenis: 'Tugas kelompok',
      teknologi: 'Java, SQLite',
      isi: 'Aplikasi Android untuk mencatat, mencari, dan mengubah data pasien yang tersimpan di perangkat.',
      kode: 'https://github.com/iamdyadra/Data-Pasien-app',
    },
  ],
  github: 'https://github.com/iamdyadra',
  kontak: {
    lokasi: 'Tangerang, Banten',
    whatsapp: {
      nomor: '6289507462348',
      tampil: '+62 895 0746 2348',
      pesan: 'Halo Dyadra, saya melihat portfolio Anda.',
    },
    email: 'dyadra.phindoresi@gmail.com',
    linkedin: {
      url: 'https://www.linkedin.com/in/dyadratsaafiek/',
      tampil: 'linkedin.com/in/dyadratsaafiek',
    },
  },
};
