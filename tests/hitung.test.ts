import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  akurasi, ANGKA_MAKS, bacaAngka, bacaBatas, bacaSimpanan, BATAS_AWAL, DATA_CONTOH, formatAngka,
  hariPersediaan, keCsv, laju, periksaIsian, selisih, teksHari, teksPersen, teksSelisih,
} from '../src/stok/hitung.ts';

const b = (o = {}) => ({ id: 'x', kode: 'K', nama: 'N', sistem: 0, fisik: 0, keluar30: 0, ...o });

test('selisih dan teksnya', () => {
  assert.equal(teksSelisih(selisih(b({ sistem: 10, fisik: 7 }))), 'Kurang 3');
  assert.equal(teksSelisih(selisih(b({ sistem: 10, fisik: 12 }))), 'Lebih 2');
  assert.equal(teksSelisih(selisih(b())), 'Cocok');
  assert.equal(teksSelisih(selisih(b({ sistem: ANGKA_MAKS }))), 'Kurang 999.999.999');
});

test('akurasi: contoh, kosong, dan tidak membulat jadi 100%', () => {
  assert.equal(teksPersen(akurasi(DATA_CONTOH)), '60%');
  assert.equal(akurasi([]), null);
  assert.equal(teksPersen(null), '-');
  const banyak = Array.from({ length: 3000 }, (_, i) => b({ id: String(i), fisik: i === 0 ? 1 : 0 }));
  assert.equal(teksPersen(akurasi(banyak)), '99,9%');
  assert.equal(teksPersen(akurasi([b(), b(), b({ fisik: 1 })])), '66,6%');
  assert.equal(teksPersen(akurasi([b()])), '100%');
});

test('hari persediaan dan batas tepat di 30 dan 90', () => {
  const h = (fisik: number, keluar30: number) => hariPersediaan({ fisik, keluar30 });
  assert.equal(h(100, 0), null);
  assert.equal(laju(null, BATAS_AWAL), 'Lambat');
  assert.equal(h(0, 0), null);
  assert.equal(laju(h(0, 50), BATAS_AWAL), 'Cepat');
  assert.equal(teksHari(h(0, 50)), '0 hari');
  assert.equal(laju(h(70, 70), BATAS_AWAL), 'Cepat');
  assert.equal(laju(h(71, 70), BATAS_AWAL), 'Sedang');
  assert.equal(laju(h(210, 70), BATAS_AWAL), 'Sedang');
  assert.equal(laju(h(211, 70), BATAS_AWAL), 'Lambat');
  assert.equal(teksHari(h(317, 160)), '59,4 hari');
  assert.equal(teksHari(h(ANGKA_MAKS, 1)), '29.999.999.970 hari');
  assert.equal(teksHari(h(1, ANGKA_MAKS)), 'Kurang dari 0,1 hari');
});

test('membaca angka', () => {
  assert.deepEqual(bacaAngka('1.200'), { ok: true, nilai: 1200 });
  assert.deepEqual(bacaAngka(' 007 '), { ok: true, nilai: 7 });
  assert.deepEqual(bacaAngka('0'), { ok: true, nilai: 0 });
  for (const t of ['', '-5', '\u22125', '1,5', '1.5', 'abc', '1e5', '1000000000']) assert.equal(bacaAngka(t).ok, false, t);
  assert.match((bacaAngka('-5') as { pesan: string }).pesan, /negatif/);
  assert.equal(formatAngka(1234567), '1.234.567');
});

test('batas pergerakan', () => {
  assert.equal(bacaBatas('30', '90').ok, true);
  assert.equal(bacaBatas('90', '90').ok, false);
  assert.equal(bacaBatas('', '90').ok, false);
});

test('formulir', () => {
  const kosong = periksaIsian({ kode: '', nama: ' ', sistem: '', fisik: '-1', keluar30: '2' }, [], 'a');
  assert.ok('galat' in kosong);
  assert.deepEqual(Object.keys(kosong.galat).sort(), ['fisik', 'kode', 'nama', 'sistem']);
  const kembar = periksaIsian({ kode: 'brg-001', nama: 'A', sistem: '1', fisik: '1', keluar30: '0' }, DATA_CONTOH, 'a');
  assert.ok('galat' in kembar && kembar.galat.kode);
});

test('CSV aman untuk pemisah, kutip, dan rumus', () => {
  const csv = keCsv([b({ kode: '=1+1', nama: 'Baut; "M8"', sistem: 2, fisik: 1, keluar30: 30 })], BATAS_AWAL);
  assert.ok(csv.startsWith('\uFEFFKode;Nama;'));
  assert.ok(csv.includes(`'=1+1;"Baut; ""M8""";2;1;-1;Kurang;30;1;Cepat`));
});

test('simpanan rusak tidak membuat aplikasi gagal', () => {
  assert.equal(bacaSimpanan('{'), null);
  assert.equal(bacaSimpanan('null'), null);
  assert.deepEqual(bacaSimpanan('{"barang":[{"id":1}],"batas":{"cepat":5,"sedang":1}}'), { barang: [], batas: BATAS_AWAL });
  assert.deepEqual(bacaSimpanan(JSON.stringify({ barang: [], batas: BATAS_AWAL }))?.barang, []);
});
