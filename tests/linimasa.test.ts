import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  bobotNama, buatAdegan, keadaanBawaan, keadaanCaret, keadaanCursor, keadaanGapura, keadaanNama, posisiCursor, tepiBiru, tirai, WAKTU, type BlokNama,
} from '../src/intro/linimasa.ts';

const warna = ['a', 'b', 'c', 'd', 'e'];
const layar = [[360, 640], [360, 800], [390, 844], [430, 932], [844, 390], [768, 1024], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440]] as const;

/** Tiruan judul: baris pertama besar, baris kedua lebih kecil. Di halaman angkanya diukur langsung. */
function blok(W: number): BlokNama {
  const besar = Math.min(112, Math.max(44, W * 0.085));
  const kecil = Math.max(28, besar / 2);
  const susun = (teks: string, ukuran: number, y: number, baris: number) =>
    [...teks].flatMap((huruf, i) => (huruf === ' ' ? [] : [{ huruf, x: i * ukuran * 0.52, y, w: ukuran * 0.52, h: ukuran * 1.27, ukuran, baris }]));
  const huruf = [...susun('Dyadra', besar, 0, 0), ...susun('Tsaafiek Pindho Resi', kecil, besar * 1.18, 1)];
  return { huruf, w: Math.max(...huruf.map((g) => g.x + g.w)), h: Math.max(...huruf.map((g) => g.y + g.h)) };
}

for (const [W, H] of layar)
  for (const hemat of [false, true])
    test(`adegan ${W}x${H}${hemat ? ' hemat' : ''}`, () => {
      const a = buatAdegan(W, H, blok(W), warna, hemat);
      assert.equal(a.cursor.length, hemat ? 15 : 24);
      // Nama lengkap: tiap huruf dibawa tepat satu cursor.
      assert.deepEqual(a.cursor.flatMap((k) => k.bawa).sort((x, y) => x - y), a.huruf.map((_, i) => i));
      assert.equal(a.huruf.map((g) => g.huruf).join(''), 'DyadraTsaafiekPindhoResi');
      assert.deepEqual(a.cursor[0].bawa, [0]);
      assert.equal(a.cursor[0].warna, 'a');
      assert.ok(a.nama.x >= 20 && a.nama.x + a.nama.w <= W - 20);
      assert.ok(a.nama.y > 0 && a.nama.y + a.nama.h < H);

      const masuk = a.cursor.slice(1).map((k) => k.mulai);
      masuk.slice(1).forEach((m, i) => assert.ok(m - masuk[i] >= 20 && m - masuk[i] <= 60));
      for (const k of a.cursor) {
        assert.ok(k.lepas > k.mulai + 250 && k.lepas <= WAKTU.cincin, 'semua lepas sebelum cincin');
        for (const t of [k.lepas, WAKTU.cincin, WAKTU.bersih, WAKTU.sapu]) {
          const b = keadaanBawaan(k, t);
          assert.ok(b.x === 0 && b.y === 0);
        }
        assert.equal(keadaanBawaan(k, WAKTU.bersih).skala, 1);
        assert.ok(k.p0.x < 0 || k.p0.x > W || k.p0.y < 0 || k.p0.y > H);
        const akhir = posisiCursor(k, WAKTU.bersih);
        assert.ok(akhir.x < 0 || akhir.x > W || akhir.y < 0 || akhir.y > H, `cursor ${k.id} masih di layar`);
        for (const t of [k.lepas, WAKTU.cincin, WAKTU.lesat]) {
          const p = posisiCursor(k, t - 0.5);
          const q = posisiCursor(k, t + 0.5);
          assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 6 * Math.max(1, k.rx / 160), `lompat di ${t}`);
        }
      }
      const diam = a.cursor[0];
      assert.equal(keadaanCursor(diam, diam.lepas + 400).terang, 0);
    });

test('sapuan: tepi hanya bergerak ke kiri, nama mendarat persis', () => {
  const a = buatAdegan(390, 844, blok(390), warna);
  let lalu = Infinity;
  for (let t = WAKTU.sapu; t <= WAKTU.selesai; t += 5) {
    const x = tepiBiru(a, t);
    assert.ok(x <= lalu);
    lalu = x;
  }
  assert.ok(tepiBiru(a, WAKTU.selesai) < 0);
  assert.equal(tepiBiru(a, WAKTU.sapu - 1), a.W);
  assert.ok(Math.abs(keadaanCaret(a, WAKTU.sapu).x - a.W) < 0.01);

  const tujuan = { x: 24, y: 71, skala: 1 / a.skala };
  const diam = keadaanNama(a, tujuan, WAKTU.sapu);
  assert.ok(diam.x === 0 && diam.y === 0 && diam.skala === 1);
  const n = keadaanNama(a, tujuan, WAKTU.selesai);
  assert.ok(Math.abs(a.nama.x + n.x + (a.nama.w * (1 - n.skala)) / 2 - 24) < 1e-9);
  assert.ok(Math.abs(a.nama.y + n.y + (a.nama.h * (1 - n.skala)) / 2 - 71) < 1e-9);
  assert.equal(tirai(WAKTU.sapuSelesai), 1);
  assert.equal(tirai(WAKTU.selesai), 0);
});

test('durasi: penuh 3500 ms, singkat 700 ms', () => {
  assert.equal(WAKTU.selesai, 3500);
  assert.equal(WAKTU.selesai - WAKTU.mulaiSingkat, 700);
});

test('lorong: gapura hanya mendekat, tidak terlihat saat berputar ke belakang, nama diam sebelum garis cursor', () => {
  for (const jumlah of [4, 7])
    for (let ke = 0; ke < jumlah; ke++)
      for (let t = 5; t <= WAKTU.selesai; t += 5) {
        const a = keadaanGapura(ke, jumlah, t - 5);
        const b = keadaanGapura(ke, jumlah, t);
        if (b.jarak > a.jarak + 1e-9) assert.ok(a.tampak < 0.35 && b.tampak < 0.2, `melompat di ${t}`);
      }
  assert.equal(bobotNama(0), 1);
  assert.equal(bobotNama(WAKTU.caret), 0);
});
