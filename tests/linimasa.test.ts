import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buatAdegan, keadaanBawaan, keadaanCaret, keadaanCursor, keadaanNama, posisiCursor, tepiBiru, tirai, WAKTU,
} from '../src/intro/linimasa.ts';

const warna = ['a', 'b', 'c', 'd', 'e'];
const layar = [[360, 640], [360, 800], [390, 844], [430, 932], [844, 390], [768, 1024], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440]] as const;

for (const [W, H] of layar)
  for (const hemat of [false, true])
    test(`adegan ${W}x${H}${hemat ? ' hemat' : ''}`, () => {
      const a = buatAdegan(W, H, 52 / 44, warna, hemat);
      assert.equal(a.cursor.length, hemat ? 13 : 20);
      assert.equal(a.cursor.filter((k) => k.jenis === 'huruf').length, 6);
      assert.equal(a.balok.length, 14);
      assert.equal(new Set(a.balok.map((b) => `${b.x},${b.y}`)).size, 14);
      assert.equal(a.cursor[0].jenis, 'huruf');
      assert.equal(a.cursor[0].warna, 'a');
      assert.ok(a.nama.x >= 24 && a.nama.x + a.nama.w <= W - 24);
      assert.ok(a.rak.y + a.rak.h < H);

      const masuk = a.cursor.slice(1).map((k) => k.mulai);
      masuk.slice(1).forEach((m, i) => assert.ok(m - masuk[i] >= 20 && m - masuk[i] <= 60));
      for (const k of a.cursor) {
        assert.ok(k.lepas <= WAKTU.cincin, 'semua lepas sebelum cincin');
        // Bawaan mendarat tepat dan tidak bergeser lagi.
        for (const t of [k.lepas, 1500, 1900, 2300, 2430]) {
          const b = keadaanBawaan(k, t);
          assert.ok(b.x === 0 && b.y === 0);
        }
        assert.equal(keadaanBawaan(k, 1900).skala, 1);
        // Masuk dari luar layar, dan keluar layar sebelum menghilang.
        assert.ok(k.p0.x < 0 || k.p0.x > W || k.p0.y < 0 || k.p0.y > H);
        const akhir = posisiCursor(k, WAKTU.bersih);
        assert.ok(akhir.x < 0 || akhir.x > W || akhir.y < 0 || akhir.y > H, `cursor ${k.id} masih di layar`);
        // Tidak melompat: maksimal perpindahan per milidetik terbatas dan mulus di sambungan.
        for (const t of [k.lepas, WAKTU.cincin, WAKTU.lesat]) {
          const p = posisiCursor(k, t - 0.5);
          const q = posisiCursor(k, t + 0.5);
          assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 6 * Math.max(1, k.rx / 160), `lompat di ${t}`);
        }
      }
      // Ekor hilang saat cursor diam.
      const diam = a.cursor[0];
      assert.equal(keadaanCursor(diam, diam.lepas + 400).terang, 0);
    });

test('sapuan: tepi hanya bergerak ke kiri, nama mendarat persis', () => {
  const a = buatAdegan(390, 844, 52 / 44, warna);
  let lalu = Infinity;
  for (let t = WAKTU.sapu; t <= WAKTU.selesai; t += 5) {
    const x = tepiBiru(a, t);
    assert.ok(x <= lalu);
    lalu = x;
  }
  assert.ok(tepiBiru(a, WAKTU.selesai) < 0);
  assert.equal(tepiBiru(a, WAKTU.sapu - 1), a.W);
  assert.ok(Math.abs(keadaanCaret(a, WAKTU.sapu).x - a.W) < 0.01);

  const tujuan = { x: 24, y: 71, skala: 44 / a.ukuranHuruf };
  const diam = keadaanNama(a, tujuan, WAKTU.sapu);
  assert.ok(diam.x === 0 && diam.y === 0 && diam.skala === 1);
  const n = keadaanNama(a, tujuan, WAKTU.selesai);
  const kiri = a.nama.x + n.x + (a.nama.w * (1 - n.skala)) / 2;
  const atas = a.nama.y + n.y + (a.nama.h * (1 - n.skala)) / 2;
  assert.ok(Math.abs(kiri - 24) < 1e-9 && Math.abs(atas - 71) < 1e-9);
  assert.equal(tirai(WAKTU.sapuSelesai), 1);
  assert.equal(tirai(WAKTU.selesai), 0);
});

test('durasi: penuh 2800 ms, singkat 700 ms', () => {
  assert.equal(WAKTU.selesai, 2800);
  assert.equal(WAKTU.selesai - WAKTU.mulaiSingkat, 700);
});
