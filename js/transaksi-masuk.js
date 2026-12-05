/* =============================================
   TRANSAKSI-MASUK.JS – Logika Barang Masuk
   ============================================= */

let masukEditId = null;

function initMasuk() {
  setDefaultTanggal();
  isiSelectBarang('masuk-barang');
  renderTabelMasuk();
}

function setDefaultTanggal() {
  const today = hariIni();
  const el = document.getElementById('masuk-tanggal');
  if (el) el.value = today;
  const df = document.getElementById('filter-dari');
  const ds = document.getElementById('filter-sampai');
  if (df) df.value = today;
  if (ds) ds.value = today;
}

function isiSelectBarang(selectId) {
  const sel    = document.getElementById(selectId);
  if (!sel) return;
  const barang = getAllBarang();
  sel.innerHTML = '<option value="">-- Pilih Barang --</option>' +
    barang.map(b => `<option value="${b.id}">${b.nama} (Stok: ${b.stok})</option>`).join('');
}

/* ---- Render Tabel ---- */
function renderTabelMasuk(data) {
  const list  = data || getAllMasuk();
  const tbody = document.getElementById('tbody-masuk');
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Belum ada data barang masuk.</td></tr>';
    updateRingkasan(list);
    return;
  }

  tbody.innerHTML = list
    .slice().reverse()
    .map(t => `
      <tr>
        <td><code style="font-size:11px;">${t.noNota || '-'}</code></td>
        <td>${formatTanggal(t.tanggal)}</td>
        <td><strong>${t.barangNama}</strong></td>
        <td>${t.supplier || '-'}</td>
        <td style="font-weight:700;">${t.qty}</td>
        <td>${t.satuan || '-'}</td>
        <td>${formatRupiah(t.harga)}</td>
        <td>${formatRupiah(t.total)}</td>
        <td style="font-size:12px; color:var(--text-muted);">${t.keterangan || '-'}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon btn-delete" onclick="hapusMasukUI('${t.id}')" title="Hapus"><i class="ic" data-ic="trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');

  updateRingkasan(list);
}

function updateRingkasan(list) {
  document.getElementById('total-transaksi-masuk').textContent = list.length;
  const total = list.reduce((s, t) => s + (t.total || 0), 0);
  document.getElementById('total-nilai-masuk').textContent = formatRupiah(total);
}

/* ---- Filter ---- */
function filterTransaksi() {
  const dari    = document.getElementById('filter-dari').value;
  const sampai  = document.getElementById('filter-sampai').value;
  const q       = document.getElementById('search-transaksi').value.toLowerCase();
  let data = getAllMasuk();
  if (dari)   data = data.filter(t => t.tanggal >= dari);
  if (sampai) data = data.filter(t => t.tanggal <= sampai);
  if (q)      data = data.filter(t => t.barangNama.toLowerCase().includes(q) || (t.supplier||'').toLowerCase().includes(q));
  renderTabelMasuk(data);
}

function resetFilter() {
  setDefaultTanggal();
  document.getElementById('search-transaksi').value = '';
  renderTabelMasuk();
}

/* ---- Auto-isi data barang ---- */
function isiDataBarangMasuk() {
  const id = document.getElementById('masuk-barang').value;
  const b  = getBarangById(id);
  if (!b) return;
  document.getElementById('masuk-supplier').value = b.supplier || '';
  document.getElementById('masuk-satuan').value   = b.satuan || '';
  document.getElementById('masuk-harga').value    = b.hargaBeli || 0;
  hitungTotal();
}

function hitungTotal() {
  const qty   = parseInt(document.getElementById('masuk-qty').value) || 0;
  const harga = parseFloat(document.getElementById('masuk-harga').value) || 0;
  document.getElementById('masuk-total').value = formatRupiah(qty * harga);
}

/* ---- Modal ---- */
function bukaModalMasuk() {
  masukEditId = null;
  document.getElementById('masuk-nota').value      = '';
  document.getElementById('masuk-tanggal').value   = hariIni();
  document.getElementById('masuk-barang').value    = '';
  document.getElementById('masuk-supplier').value  = '';
  document.getElementById('masuk-qty').value       = '1';
  document.getElementById('masuk-satuan').value    = '';
  document.getElementById('masuk-harga').value     = '0';
  document.getElementById('masuk-total').value     = formatRupiah(0);
  document.getElementById('masuk-keterangan').value = '';
  isiSelectBarang('masuk-barang');
  document.getElementById('modal-masuk').style.display = 'flex';
}

function tutupModal() {
  document.getElementById('modal-masuk').style.display = 'none';
}

/* ---- Simpan ---- */
function simpanMasuk() {
  const barangId = document.getElementById('masuk-barang').value;
  const qty      = parseInt(document.getElementById('masuk-qty').value);
  const tanggal  = document.getElementById('masuk-tanggal').value;

  if (!barangId)   { showToast('Pilih barang terlebih dahulu!', 'error'); return; }
  if (!qty || qty < 1) { showToast('Jumlah harus lebih dari 0!', 'error'); return; }
  if (!tanggal)    { showToast('Tanggal wajib diisi!', 'error'); return; }

  const barang = getBarangById(barangId);
  const obj = {
    noNota:     document.getElementById('masuk-nota').value.trim() || `MSK-${Date.now()}`,
    tanggal,
    barangId,
    barangNama: barang ? barang.nama : '',
    satuan:     barang ? barang.satuan : '',
    supplier:   document.getElementById('masuk-supplier').value.trim(),
    qty,
    harga:      parseFloat(document.getElementById('masuk-harga').value) || 0,
    keterangan: document.getElementById('masuk-keterangan').value.trim(),
  };

  tambahMasuk(obj);
  tutupModal();
  renderTabelMasuk();
  isiSelectBarang('masuk-barang');
  showToast(`${qty} ${barang?.satuan || ''} ${barang?.nama} berhasil dicatat sebagai masuk.`, 'success');
}

/* ---- Hapus ---- */
let hapusMasukTargetId = null;

function hapusMasukUI(id) {
  const list = getAllMasuk();
  const trx  = list.find(t => t.id === id);
  hapusMasukTargetId = id;
  document.getElementById('hapus-masuk-nama').textContent = trx ? trx.barangNama : '';
  document.getElementById('modal-hapus-masuk').style.display = 'flex';
}

function konfirmasiHapusMasuk() {
  if (!hapusMasukTargetId) return;
  hapusMasuk(hapusMasukTargetId);
  hapusMasukTargetId = null;
  document.getElementById('modal-hapus-masuk').style.display = 'none';
  renderTabelMasuk();
  isiSelectBarang('masuk-barang');
  showToast('Transaksi dihapus & stok dikembalikan.', 'warning');
}

document.addEventListener('DOMContentLoaded', initMasuk);
