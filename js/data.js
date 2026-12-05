/* =============================================
   DATA.JS – Penyimpanan data di localStorage
   Semua fungsi CRUD data terpusat di sini
   ============================================= */

const DB_KEYS = {
  BARANG:  'stokku_barang',
  MASUK:   'stokku_masuk',
  KELUAR:  'stokku_keluar',
  RIWAYAT: 'stokku_riwayat',
};

/* ---- Penyimpanan MySQL melalui API PHP ---- */
const API_URL = location.pathname.includes('/pages/') ? '../api/index.php' : 'api/index.php';
let mysqlAktif = false;

function requestAPI(method, body) {
  const xhr = new XMLHttpRequest();
  try {
    xhr.open(method, API_URL, false); // sinkron agar fungsi CRUD lama tetap kompatibel
    if (method !== 'GET') xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(method === 'GET' ? null : JSON.stringify(body));
    if (xhr.status >= 200 && xhr.status < 300) return JSON.parse(xhr.responseText);
  } catch (e) { console.error('API StokKu:', e); }
  return null;
}

// Ambil data MySQL saat halaman dibuka; localStorage hanya menjadi cadangan offline.
(function bootstrapDatabase() {
  const response = requestAPI('GET');
  if (response && response.success && response.data) {
    mysqlAktif = true;
    Object.entries(response.data).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value || [])));
    localStorage.setItem('stokku_mysql_status', 'connected');
  } else {
    localStorage.setItem('stokku_mysql_status', 'disconnected');
    console.warn('MySQL belum terhubung. Data lokal digunakan sementara.');
  }
})();

function dbGet(key) { return JSON.parse(localStorage.getItem(key) || '[]'); }
function dbSet(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  if (!mysqlAktif) return;
  const payload = {};
  Object.values(DB_KEYS).forEach(k => payload[k] = dbGet(k));
  const response = requestAPI('POST', payload);
  if (!response || !response.success) {
    mysqlAktif = false;
    localStorage.setItem('stokku_mysql_status', 'disconnected');
    console.error('Penyimpanan MySQL gagal. Periksa koneksi API.');
  }
}

function buatID(prefix) {
  const now = Date.now();
  return `${prefix}-${now}`;
}

/* ============ BARANG ============ */
function getAllBarang()     { return dbGet(DB_KEYS.BARANG); }
function setAllBarang(arr) { dbSet(DB_KEYS.BARANG, arr); }

function tambahBarang(obj) {
  const list = getAllBarang();
  obj.id   = buatID('BRG');
  obj.stok = parseInt(obj.stok) || 0;
  obj.minStok = parseInt(obj.minStok) || 5;
  list.push(obj);
  setAllBarang(list);
  return obj;
}

function updateBarang(id, obj) {
  const list = getAllBarang();
  const idx  = list.findIndex(b => b.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...obj, id };
    setAllBarang(list);
  }
}

function hapusBarang(id) {
  const list = getAllBarang().filter(b => b.id !== id);
  setAllBarang(list);
}

function getBarangById(id) {
  return getAllBarang().find(b => b.id === id) || null;
}

function updateStokBarang(id, selisih, label) {
  const list = getAllBarang();
  const idx  = list.findIndex(b => b.id === id);
  if (idx === -1) return null;
  const before = list[idx].stok;
  list[idx].stok = Math.max(0, before + selisih);
  setAllBarang(list);
  return { before, after: list[idx].stok, barang: list[idx] };
}

/* ============ BARANG MASUK ============ */
function getAllMasuk()     { return dbGet(DB_KEYS.MASUK); }
function setAllMasuk(arr) { dbSet(DB_KEYS.MASUK, arr); }

function tambahMasuk(obj) {
  const list = getAllMasuk();
  obj.id  = buatID('MSK');
  obj.qty = parseInt(obj.qty);
  obj.harga = parseFloat(obj.harga) || 0;
  obj.total = obj.qty * obj.harga;

  // Update stok barang
  const hasil = updateStokBarang(obj.barangId, obj.qty, 'masuk');

  // Catat riwayat
  if (hasil) {
    tambahRiwayat({
      tanggal:   obj.tanggal,
      jenis:     'masuk',
      noRef:     obj.noNota,
      barangId:  obj.barangId,
      barangNama: hasil.barang.nama,
      qty:        obj.qty,
      stokSebelum: hasil.before,
      stokSesudah: hasil.after,
      keterangan: obj.keterangan || '',
    });
  }

  list.push(obj);
  setAllMasuk(list);
  return obj;
}

function hapusMasuk(id) {
  const list = getAllMasuk();
  const trx  = list.find(t => t.id === id);
  if (trx) {
    // Kembalikan stok
    updateStokBarang(trx.barangId, -trx.qty, 'batal masuk');
  }
  setAllMasuk(list.filter(t => t.id !== id));
}

/* ============ BARANG KELUAR ============ */
function getAllKeluar()     { return dbGet(DB_KEYS.KELUAR); }
function setAllKeluar(arr) { dbSet(DB_KEYS.KELUAR, arr); }

function tambahKeluar(obj) {
  const list = getAllKeluar();
  obj.id  = buatID('KLR');
  obj.qty = parseInt(obj.qty);
  obj.harga = parseFloat(obj.harga) || 0;
  obj.total = obj.qty * obj.harga;

  // Cek stok cukup
  const barang = getBarangById(obj.barangId);
  if (!barang || barang.stok < obj.qty) return { error: 'Stok tidak mencukupi!' };

  // Update stok barang
  const hasil = updateStokBarang(obj.barangId, -obj.qty, 'keluar');

  // Catat riwayat
  if (hasil) {
    tambahRiwayat({
      tanggal:    obj.tanggal,
      jenis:      'keluar',
      noRef:      obj.noInvoice,
      barangId:   obj.barangId,
      barangNama: hasil.barang.nama,
      qty:        obj.qty,
      stokSebelum: hasil.before,
      stokSesudah: hasil.after,
      keterangan:  obj.keterangan || '',
    });
  }

  // Cek stok menipis setelah transaksi
  const updatedBarang = getBarangById(obj.barangId);
  let warning = null;
  if (updatedBarang && updatedBarang.stok <= updatedBarang.minStok) {
    warning = `⚠️ Stok ${updatedBarang.nama} menipis (tersisa ${updatedBarang.stok} ${updatedBarang.satuan})`;
  }

  list.push(obj);
  setAllKeluar(list);
  return { obj, warning };
}

function hapusKeluar(id) {
  const list = getAllKeluar();
  const trx  = list.find(t => t.id === id);
  if (trx) {
    // Kembalikan stok
    updateStokBarang(trx.barangId, trx.qty, 'batal keluar');
  }
  setAllKeluar(list.filter(t => t.id !== id));
}

/* ============ RIWAYAT STOK ============ */
function getAllRiwayat()     { return dbGet(DB_KEYS.RIWAYAT); }
function setAllRiwayat(arr) { dbSet(DB_KEYS.RIWAYAT, arr); }

function tambahRiwayat(obj) {
  const list = getAllRiwayat();
  obj.id = buatID('RWY');
  list.unshift(obj); // tambah di depan (terbaru dulu)
  setAllRiwayat(list);
}

function hapusRiwayatById(id) {
  const list = getAllRiwayat().filter(r => r.id !== id);
  setAllRiwayat(list);
}

/* ============ LAPORAN ============ */
function getLaporanPenjualan(dari, sampai) {
  const all = getAllKeluar();
  return all.filter(t => (!dari || t.tanggal >= dari) && (!sampai || t.tanggal <= sampai));
}

function getLaporanPembelian(dari, sampai) {
  const all = getAllMasuk();
  return all.filter(t => (!dari || t.tanggal >= dari) && (!sampai || t.tanggal <= sampai));
}

function getBarangTerlaris(dari, sampai) {
  const penjualan = getLaporanPenjualan(dari, sampai);
  const map = {};
  penjualan.forEach(t => {
    if (!map[t.barangId]) map[t.barangId] = { nama: t.barangNama, totalQty: 0, totalNilai: 0 };
    map[t.barangId].totalQty   += t.qty;
    map[t.barangId].totalNilai += t.total;
  });
  return Object.values(map).sort((a, b) => b.totalQty - a.totalQty);
}

function getBarangMenipis() {
  return getAllBarang().filter(b => b.stok <= b.minStok);
}

/* ============ HELPER FORMATTING ============ */
function formatRupiah(angka) {
  return 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID');
}

function formatTanggal(str) {
  if (!str) return '-';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
}

function hariIni() {
  return new Date().toISOString().split('T')[0];
}
