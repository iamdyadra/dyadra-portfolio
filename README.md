# Website portfolio Dyadra

Satu halaman web untuk laptop dan HP: intro cursor, profil, pengalaman, alat cek stok, dan kontak.
Dibuat dengan Vite, React, dan TypeScript. Tanpa server dan tanpa database.

## Melihat hasilnya
Klik dua kali `pratinjau.html`. Semua isinya ada di satu file itu.

## Mengubah isi
Semua teks portfolio ada di `src/content.ts`. Foto ada di `src/foto.jpg` (rasio 3:4, sebaiknya 720 x 960 piksel).

## Menjalankan saat mengedit
Butuh Node.js 22.18 atau lebih baru.

    npm install
    npm run dev      # buka alamat yang muncul, berubah langsung saat file disimpan
    npm test         # tes hitungan stok dan linimasa intro
    npm run build    # hasil untuk diunggah ada di folder dist, sekalian membuat pratinjau.html

## Memperbarui CV
File CV ada di `public/CV-Dyadra-Tsaafiek-Pindho-Resi.pdf` dan dibuat dari halaman ini juga. Setelah mengubah isi:
buka websitenya di Chrome, tekan Ctrl+P, pilih Simpan sebagai PDF, lalu timpa file itu dan build ulang.

## Alamat online
https://dyadra.vercel.app, di Vercel (proyek `dyadra`). Setiap push ke cabang `main` memperbarui website secara otomatis. Kalau alamatnya berubah, ganti `situs.alamat` di `src/content.ts`
lalu unggah ulang, supaya tautannya tampil dengan gambar saat dibagikan di WhatsApp atau LinkedIn.

## Letak kode
- `src/intro/linimasa.ts`: waktu dan jalur intro
- `src/intro/intro.ts`: menggambar intro
- `src/intro/ikuti.ts`: cursor yang mengikuti mouse di seluruh halaman, dan jari di area nama
- `src/paralaks.ts`: gerak parallax kotak dan denah
- `src/intro/seret.ts`: huruf nama yang bisa digeser
- `src/Alur.tsx`: denah gudang interaktif
- `src/stok/hitung.ts`: rumus cek stok
