/**
 * Matematika intro. Semua gerak dihitung dari satu angka: t (milidetik, 0 sampai 2800).
 * Tidak ada impor di file ini supaya bisa dites langsung dengan Node.
 */

export const WAKTU = {
  pembawaPertama: 0,
  kawanan: 300,
  cincin: 1500,
  lesat: 1770,
  bersih: 1900,
  caret: 1900,
  memanjang: 2200,
  keTepi: 2320,
  sapu: 2430,
  sapuSelesai: 2700,
  selesai: 2800,
  /** Versi singkat memakai linimasa yang sama, mulai dari sini (700 ms terakhir). */
  mulaiSingkat: 2100,
} as const;

/**
 * Posisi tiap huruf "Dyadra" (satuan em), diukur dari Overpass ExtraBold lengkap dengan kerning,
 * supaya huruf yang mendarat satu per satu persis menutupi judul asli di halaman.
 */
export const HURUF_NAMA = [
  { huruf: 'D', x: 0, lebar: 0.6965 },
  { huruf: 'y', x: 0.6965, lebar: 0.556 },
  { huruf: 'a', x: 1.2525, lebar: 0.569 },
  { huruf: 'd', x: 1.8215, lebar: 0.582 },
  { huruf: 'r', x: 2.4035, lebar: 0.418 },
  { huruf: 'a', x: 2.8215, lebar: 0.5675 },
] as const;
export const LEBAR_NAMA = 3.389;

export const LABEL = [
  'Stok', 'Inbound', 'Outbound', 'SAP', 'WMS', 'Stock card',
  'Forklift', 'Reach truck', 'Laporan', 'Pengiriman', 'Penerimaan', 'Layout',
] as const;

type Titik = { x: number; y: number };

export type Cursor = {
  id: number;
  jenis: 'huruf' | 'balok';
  label: string;
  warna: string;
  mulai: number;
  lepas: number;
  pangkat: number;
  p0: Titik;
  c: Titik;
  p1: Titik;
  mundur: Titik;
  /** Bidang elips cincin. */
  pusat: Titik;
  rx: number;
  ry: number;
  sudutAwal: number;
  jauhAwal: number;
  geser: number;
};

export type Kotak = { x: number; y: number; w: number; h: number };
export type Balok = Kotak & { cursor: number; warna: string };

export type Adegan = {
  W: number;
  H: number;
  ukuranHuruf: number;
  tinggiBaris: number;
  nama: Kotak;
  cursor: Cursor[];
  balok: Balok[];
  rak: Kotak;
  hurufTerakhir: number;
};

const jepit = (v: number, a: number, b: number) => {
  return v < a ? a : v > b ? b : v;
};
const halus = (u: number) => {
  const k = jepit(u, 0, 1);
  return k * k * (3 - 2 * k);
};
const antara = (t: number, a: number, b: number) => {
  return jepit((t - a) / (b - a), 0, 1);
};
/** Cepat di tengah, tenang di kedua ujung. */
const masukKeluar = (u: number) => {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

function acak(benih: number) {
  let s = benih;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Susun adegan untuk satu ukuran layar. hemat = 7 pembawa balok untuk perangkat lambat. */
export function buatAdegan(W: number, H: number, rasioBaris: number, warna: readonly string[], hemat = false): Adegan {
  const r = acak(20261230);
  const ukuranHuruf = Math.min((W * 0.74) / LEBAR_NAMA, H * 0.26, 200);
  const tinggiBaris = ukuranHuruf * rasioBaris;
  const lebarNama = ukuranHuruf * LEBAR_NAMA;
  const nama = {
    x: Math.round((W - lebarNama) / 2),
    y: Math.round(H * 0.44 - tinggiBaris / 2),
    w: lebarNama,
    h: tinggiBaris,
  };

  // Rak 7 x 2 selebar nama.
  const sela = 6;
  const tinggiBalok = Math.round(ukuranHuruf * 0.26);
  const lebarBalok = (lebarNama - sela * 6) / 7;
  const jarakRak = tinggiBalok + 14;
  const rak = { x: nama.x, y: nama.y + nama.h + 16, w: lebarNama, h: jarakRak * 2 };

  const pusat = { x: W / 2, y: (nama.y + rak.y + rak.h) / 2 };
  const rx = Math.min(W * 0.43, lebarNama * 0.58);
  const ry = Math.min((rak.y + rak.h - nama.y) / 2 + 56, H * 0.3);

  const jumlahBalok = hemat ? 7 : 14;
  const total = 6 + jumlahBalok;

  // Urutan masuk: huruf berselang-seling dengan balok. Kuning pembawa "D" masuk paling dulu.
  const urutan: { jenis: 'huruf' | 'balok'; ke: number }[] = [];
  let h = 0;
  let b = 0;
  for (let i = 0; i < total; i++) {
    const giliranHuruf = h < 6 && i * 6 >= h * total;
    if (giliranHuruf) urutan.push({ jenis: 'huruf', ke: h++ });
    else urutan.push({ jenis: 'balok', ke: b++ });
  }

  const cursor: Cursor[] = [];
  const balok: Balok[] = [];
  let mulai: number = WAKTU.kawanan;

  urutan.forEach((u, id) => {
    const w = id === 0 ? warna[0] : warna[(id + Math.floor(id / 10)) % warna.length];
    let p1: Titik;
    if (u.jenis === 'huruf') {
      const g = HURUF_NAMA[u.ke];
      p1 = {
        x: nama.x + (g.x + g.lebar * 0.72) * ukuranHuruf,
        y: nama.y + tinggiBaris * 0.74,
      };
    } else {
      const kolom = u.ke % 7;
      const baris = hemat ? [0, 1] : [u.ke < 7 ? 1 : 0]; // baris bawah diisi dulu
      baris.forEach((n) =>
        balok.push({
          x: rak.x + kolom * (lebarBalok + sela),
          y: rak.y + n * jarakRak,
          w: lebarBalok,
          h: tinggiBalok,
          cursor: id,
          warna: w,
        }),
      );
      const terakhir = balok[balok.length - 1];
      p1 = { x: terakhir.x + lebarBalok * 0.6, y: terakhir.y + tinggiBalok * 0.6 };
    }

    // Titik masuk: berganti-ganti dari keempat tepi.
    const s = 0.1 + r() * 0.8;
    const luar = 70;
    const tepi = [
      { x: -luar, y: H * s },
      { x: W + luar, y: H * (1 - s) },
      { x: W * s, y: -luar },
      { x: W * (1 - s), y: H + luar },
    ];
    const p0 = id === 0 ? { x: -40, y: H * 0.92 } : tepi[(id * 3 + 1) % 4];

    // Titik kendali digeser tegak lurus supaya jalurnya melengkung, arah bergantian.
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const lengkung = (id % 2 ? 1 : -1) * (0.22 + r() * 0.3);
    const c = { x: p0.x + dx * 0.55 - dy * lengkung, y: p0.y + dy * 0.55 + dx * lengkung };

    const mulaiIni = id === 0 ? 0 : mulai;
    if (id > 0) mulai += 22 + Math.round(r() * (hemat ? 36 : 24));
    // Huruf terakhir terkunci tepat sebelum cincin mulai.
    const durasi = id === 0 ? 760 : 420 + r() * 130;
    const lepas = Math.min(mulaiIni + durasi, WAKTU.cincin - 20);

    const arah = Math.PI * (0.15 + r() * 0.35);
    cursor.push({
      id,
      jenis: u.jenis,
      label: LABEL[id % LABEL.length],
      warna: w,
      mulai: mulaiIni,
      lepas,
      pangkat: 2.4 + r() * 1.4,
      p0,
      c,
      p1,
      mundur: { x: Math.cos(arah) * 14, y: Math.sin(arah) * 14 },
      pusat,
      rx,
      ry,
      sudutAwal: 0,
      jauhAwal: 0,
      geser: 0,
    });
  });

  // Cincin: tiap cursor mulai dari tempatnya berada, lalu merapat ke jarak yang rata.
  cursor.forEach((k) => {
    const q = posisiMasuk(k, WAKTU.cincin);
    const nx = (q.x - k.pusat.x) / k.rx;
    const ny = (q.y - k.pusat.y) / k.ry;
    k.sudutAwal = Math.atan2(ny, nx);
    k.jauhAwal = Math.hypot(nx, ny);
  });
  const urut = [...cursor].sort((a, z) => a.sudutAwal - z.sudutAwal);
  const rata = urut.reduce((j, k, i) => j + k.sudutAwal - (i / total) * 2 * Math.PI, 0) / total;
  urut.forEach((k, i) => {
    k.geser = rata + (i / total) * 2 * Math.PI - k.sudutAwal;
  });

  const hurufTerakhir = Math.max(...cursor.filter((k) => k.jenis === 'huruf').map((k) => k.lepas));
  return { W, H, ukuranHuruf, tinggiBaris, nama, cursor, balok, rak, hurufTerakhir };
}

/** Posisi ujung cursor saat masuk, melepas, lalu mundur sedikit. */
export function posisiMasuk(k: Cursor, t: number): Titik {
  if (t <= k.mulai) return { x: k.p0.x, y: k.p0.y };
  if (t < k.lepas) {
    const u = 1 - Math.pow(1 - (t - k.mulai) / (k.lepas - k.mulai), k.pangkat);
    const v = 1 - u;
    return {
      x: v * v * k.p0.x + 2 * v * u * k.c.x + u * u * k.p1.x,
      y: v * v * k.p0.y + 2 * v * u * k.c.y + u * u * k.p1.y,
    };
  }
  const m = halus((t - k.lepas) / 220);
  return { x: k.p1.x + k.mundur.x * m, y: k.p1.y + k.mundur.y * m };
}

export function posisiCursor(k: Cursor, t: number): Titik {
  if (t <= WAKTU.cincin) return posisiMasuk(k, t);
  const putar = antara(t, WAKTU.cincin, WAKTU.lesat + 30);
  const s = k.sudutAwal + k.geser * halus(putar * 2) + 2 * Math.PI * (putar * putar * (1.6 - 0.6 * putar));
  const lesat = Math.max(0, t - WAKTU.lesat) / (WAKTU.bersih - WAKTU.lesat);
  const jauh = k.jauhAwal + (1 - k.jauhAwal) * halus(putar * 2.4) + 5 * lesat * lesat;
  return { x: k.pusat.x + Math.cos(s) * k.rx * jauh, y: k.pusat.y + Math.sin(s) * k.ry * jauh };
}

/** Posisi, arah, dan panjang ekor. Ekor hilang saat cursor berhenti. */
export function keadaanCursor(k: Cursor, t: number) {
  const p = posisiCursor(k, t);
  const q = posisiCursor(k, t - 10);
  const vx = (p.x - q.x) / 10;
  const vy = (p.y - q.y) / 10;
  const laju = Math.sqrt(vx * vx + vy * vy);
  return {
    x: p.x,
    y: p.y,
    tampak: t > k.mulai && t < WAKTU.bersih ? 1 : 0,
    arah: Math.atan2(vy, vx),
    ekor: Math.min(150, laju * 62),
    terang: jepit((laju - 0.08) / 0.5, 0, 1),
  };
}

/** Barang bawaan: geseran terhadap tempat akhirnya. Tepat 0 sejak dilepas. */
export function keadaanBawaan(k: Cursor, t: number) {
  if (t >= k.lepas) {
    const d = t - k.lepas;
    const sisa = jepit(1 - d / 260, 0, 1);
    return {
      x: 0,
      y: 0,
      skala: 1 + 0.14 * Math.exp(-d / 70) * Math.cos(d / 36) * sisa * sisa,
      tampak: 1,
      kotak: jepit(1 - d / 160, 0, 1),
    };
  }
  const p = posisiMasuk(k, t);
  return { x: p.x - k.p1.x, y: p.y - k.p1.y, skala: 1.14, tampak: t > k.mulai ? 1 : 0, kotak: 1 };
}

/** Garis cursor teks. x = tepi kanan area biru saat menyapu. */
export function keadaanCaret(a: { W: number; H: number; nama: Kotak }, t: number) {
  const x0 = Math.min(a.nama.x + a.nama.w + 10, a.W - 12);
  const dasar = (a.nama.h * 0.86) / a.H;
  const panjang = dasar + (1 - dasar) * masukKeluar(antara(t, WAKTU.memanjang, WAKTU.keTepi));
  const tengah = a.nama.y + a.nama.h / 2;
  const y = tengah + (a.H / 2 - tengah) * antara(panjang, dasar, 1);
  const keTepi = masukKeluar(antara(t, WAKTU.keTepi, WAKTU.sapu));
  const sapu = masukKeluar(antara(t, WAKTU.sapu, WAKTU.sapuSelesai));
  const x = t < WAKTU.sapu ? x0 + (a.W - x0) * keTepi : a.W - (a.W + 12) * sapu;
  // Satu kali berkedip di antara 1900 dan 2200 ms.
  const nyala = t < WAKTU.caret ? 0 : t < 2010 ? antara(t, 1900, 1930) : t < 2110 ? 0 : 1;
  return { x, y, panjang, tampak: t >= WAKTU.selesai ? 0 : nyala };
}

/** Tepi kanan area biru. Selebar layar sampai sapuan dimulai. */
export function tepiBiru(a: { W: number; H: number; nama: Kotak }, t: number) {
  return t < WAKTU.sapu ? a.W : keadaanCaret(a, t).x;
}

/** Nama bergerak dari tengah layar ke judul halaman, bersamaan dengan sapuan. */
export function keadaanNama(a: { nama: Kotak }, tujuan: { x: number; y: number; skala: number }, t: number) {
  const u = masukKeluar(antara(t, WAKTU.sapu, WAKTU.sapuSelesai));
  const skala = 1 + (tujuan.skala - 1) * u;
  // Transform berpusat di tengah kotak, jadi digeser supaya pojok kiri atasnya yang mendarat.
  return {
    x: (tujuan.x - a.nama.x) * u + ((skala - 1) * a.nama.w) / 2,
    y: (tujuan.y - a.nama.y) * u + ((skala - 1) * a.nama.h) / 2,
    skala,
  };
}

/** Lapisan putih menutupi halaman sampai nama mendarat, lalu memudar. */
export function tirai(t: number) {
  return 1 - antara(t, WAKTU.sapuSelesai, WAKTU.selesai - 10);
}
