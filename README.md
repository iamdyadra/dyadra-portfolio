# Portfolio Dyadra Tsaafiek Pindho Resi

Inventory control dan operasional gudang, Tangerang. Pengalaman lebih dari 3 tahun, terbiasa dengan SAP, WMS, dan Microsoft Office.

**[Buka website](https://dyadra.vercel.app)** · [Unduh CV (PDF)](public/CV-Dyadra-Tsaafiek-Pindho-Resi.pdf) · [LinkedIn](https://www.linkedin.com/in/dyadratsaafiek/)

[![Tampilan pembuka website Dyadra](public/pratinjau-tautan.png)](https://dyadra.vercel.app)

## Cek stok

Bagian website ini bisa langsung dicoba. Isi stok fisik, lalu selisihnya dengan stok sistem dan akurasinya dihitung saat itu juga.

![Tabel cek stok: stok sistem, stok fisik, selisih, barang keluar 30 hari, dan hari persediaan](docs/cek-stok.png)

| Yang dihitung | Caranya |
|---|---|
| Selisih | Stok fisik dikurangi stok sistem |
| Akurasi stok | Jumlah barang yang cocok dibagi jumlah semua barang |
| Hari persediaan | Stok fisik x 30, dibagi barang keluar dalam 30 hari |
| Pergerakan | Cepat sampai 30 hari persediaan, sedang sampai 90 hari, selebihnya lambat. Batasnya bisa diubah |

Hasilnya bisa diunduh sebagai CSV untuk dibuka di Excel. Angka di gambar adalah data contoh, bukan data perusahaan. Data yang diisi hanya tersimpan di browser pemakainya.

## Isi lainnya

- Pengalaman kerja di PT Zyrexindo Mandiri Buana, PT Mitsuba Indonesia, dan PT Sinar Metrindo Perkasa.
- Denah gudang interaktif dari penerimaan sampai pengiriman, dengan tugas yang pernah dikerjakan di tiap langkah.

## Teknologi

Vite, React, dan TypeScript. Tanpa server dan tanpa database. Rumus cek stok dan waktu animasi intro punya tes otomatis di folder `tests`.

---

<details>
<summary><b>Catatan untuk mengubah website</b></summary>

### Mengubah isi
Semua teks ada di `src/content.ts`. Foto ada di `src/foto.jpg` (rasio 3:4, sebaiknya 720 x 960 piksel).

### Menjalankan saat mengedit
Butuh Node.js 22.18 atau lebih baru.

    npm install
    npm run dev      # buka alamat yang muncul, berubah langsung saat file disimpan
    npm test         # tes hitungan stok dan linimasa intro
    npm run build    # hasil untuk diunggah ada di folder dist, sekalian membuat pratinjau.html

`pratinjau.html` berisi seluruh website dalam satu file dan bisa dibuka dengan klik dua kali.

### Memperbarui CV
File CV dibuat dari halaman website ini. Setelah mengubah isi, buka websitenya di Chrome, tekan Ctrl+P, pilih Simpan sebagai PDF, lalu timpa `public/CV-Dyadra-Tsaafiek-Pindho-Resi.pdf`.

### Online
Website ada di Vercel (proyek `dyadra`). Setiap push ke cabang `main` memperbaruinya secara otomatis. Kalau alamatnya berubah, ganti `situs.alamat` di `src/content.ts` supaya gambar pratinjau tautan tetap tampil di WhatsApp dan LinkedIn.

### Letak kode
- `src/intro/linimasa.ts`: waktu dan jalur intro
- `src/intro/intro.ts`: menggambar intro
- `src/intro/ikuti.ts`: cursor yang mengikuti mouse di seluruh halaman, dan jari di area nama
- `src/intro/seret.ts`: huruf nama yang bisa digeser
- `src/paralaks.ts`: gerak parallax kotak dan denah
- `src/Alur.tsx`: denah gudang interaktif
- `src/stok/hitung.ts`: rumus cek stok

</details>
