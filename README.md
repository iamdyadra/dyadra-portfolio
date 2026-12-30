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

## Menaruh online
Unggah isi folder `dist` ke hosting statis mana pun. Setelah punya alamat, isi `situs.alamat` di `src/content.ts`
lalu build ulang, supaya tautannya tampil dengan gambar saat dibagikan di WhatsApp atau LinkedIn.

## Letak kode
- `src/intro/linimasa.ts`: waktu dan jalur intro
- `src/intro/intro.ts`: menggambar intro
- `src/intro/ikuti.ts`: cursor yang mengikuti mouse atau jari di area nama
- `src/stok/hitung.ts`: rumus cek stok
