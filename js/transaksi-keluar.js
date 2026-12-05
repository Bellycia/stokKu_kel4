/* =============================================
   TRANSAKSI-KELUAR.JS – Logika Barang Keluar (Penjualan)
   ============================================= */

function initKeluar() {
  setDefaultTanggal();
  isiSelectBarang('keluar-barang');
  renderTabelKeluar();
}

function setDefaultTanggal() {
  const today = hariIni();
  const el = document.getElementById('keluar-tanggal');
  if (el) el.value = today;
  const df = document.getElementById('filter-dari');
  const ds = document.getElementById('filter-sampai');
  if (df) df.value = today;
  if (ds) ds.value = today;
}

function isiSelectBarang(selectId) {
  const sel    = document.getElementById(selectId);
  if (!sel) return;
  const barang = getAllBarang().filter(b => b.stok > 0);
  sel.innerHTML = '<option value="">-- Pilih Barang --</option>' +
    barang.map(b => `<option value="${b.id}">${b.nama} (Stok: ${b.stok} ${b.satuan})</option>`).join('');
}

/* ---- Render Tabel ---- */
function renderTabelKeluar(data) {
  const list  = data || getAllKeluar();
  const tbody = document.getElementById('tbody-keluar');
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Belum ada data penjualan.</td></tr>';
    updateRingkasan(list);
    return;
  }

  tbody.innerHTML = list
    .slice().reverse()
    .map(t => `
      <tr>
        <td><code style="font-size:11px;">${t.noInvoice || '-'}</code></td>
        <td>${formatTanggal(t.tanggal)}</td>
        <td><strong>${t.barangNama}</strong></td>
        <td>${t.pelanggan || '-'}</td>
        <td style="font-weight:700;">${t.qty}</td>
        <td>${t.satuan || '-'}</td>
        <td>${formatRupiah(t.harga)}</td>
        <td style="color:var(--success); font-weight:600;">${formatRupiah(t.total)}</td>
        <td style="font-size:12px; color:var(--text-muted);">${t.keterangan || '-'}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon btn-delete" onclick="hapusKeluarUI('${t.id}')" title="Hapus"><i class="ic" data-ic="trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');

  updateRingkasan(list);
}

function updateRingkasan(list) {
  document.getElementById('total-transaksi-keluar').textContent = list.length;
  const total = list.reduce((s, t) => s + (t.total || 0), 0);
  document.getElementById('total-nilai-keluar').textContent = formatRupiah(total);
}

/* ---- Filter ---- */
function filterTransaksi() {
  const dari    = document.getElementById('filter-dari').value;
  const sampai  = document.getElementById('filter-sampai').value;
  const q       = document.getElementById('search-transaksi').value.toLowerCase();
  let data = getAllKeluar();
  if (dari)   data = data.filter(t => t.tanggal >= dari);
  if (sampai) data = data.filter(t => t.tanggal <= sampai);
  if (q)      data = data.filter(t => t.barangNama.toLowerCase().includes(q) || (t.pelanggan||'').toLowerCase().includes(q));
  renderTabelKeluar(data);
}

function resetFilter() {
  setDefaultTanggal();
  document.getElementById('search-transaksi').value = '';
  renderTabelKeluar();
}

/* ---- Auto-isi data barang ---- */
function isiDataBarangKeluar() {
  const id = document.getElementById('keluar-barang').value;
  const b  = getBarangById(id);
  const alertEl = document.getElementById('alert-stok-kurang');

  if (!b) {
    document.getElementById('keluar-stok-tersedia').value = '';
    return;
  }
  document.getElementById('keluar-stok-tersedia').value = `${b.stok} ${b.satuan}`;
  document.getElementById('keluar-harga').value          = b.hargaJual || 0;
  if (alertEl) alertEl.style.display = 'none';
  hitungTotal();
}

function hitungTotal() {
  const id    = document.getElementById('keluar-barang').value;
  const qty   = parseInt(document.getElementById('keluar-qty').value) || 0;
  const harga = parseFloat(document.getElementById('keluar-harga').value) || 0;
  document.getElementById('keluar-total').value = formatRupiah(qty * harga);

  const alertEl = document.getElementById('alert-stok-kurang');
  if (id && alertEl) {
    const b = getBarangById(id);
    alertEl.style.display = (b && qty > b.stok) ? 'flex' : 'none';
  }
}

/* ---- Modal ---- */
function bukaModalKeluar() {
  document.getElementById('keluar-invoice').value   = '';
  document.getElementById('keluar-tanggal').value   = hariIni();
  document.getElementById('keluar-barang').value    = '';
  document.getElementById('keluar-pelanggan').value = '';
  document.getElementById('keluar-qty').value       = '1';
  document.getElementById('keluar-stok-tersedia').value = '';
  document.getElementById('keluar-harga').value     = '0';
  document.getElementById('keluar-total').value     = formatRupiah(0);
  document.getElementById('keluar-keterangan').value = '';
  document.getElementById('alert-stok-kurang').style.display = 'none';
  isiSelectBarang('keluar-barang');
  document.getElementById('modal-keluar').style.display = 'flex';
}

function tutupModal() {
  document.getElementById('modal-keluar').style.display = 'none';
}

/* ---- Simpan ---- */
function simpanKeluar() {
  const barangId = document.getElementById('keluar-barang').value;
  const qty      = parseInt(document.getElementById('keluar-qty').value);
  const tanggal  = document.getElementById('keluar-tanggal').value;

  if (!barangId)   { showToast('Pilih barang terlebih dahulu!', 'error'); return; }
  if (!qty || qty < 1) { showToast('Jumlah harus lebih dari 0!', 'error'); return; }
  if (!tanggal)    { showToast('Tanggal wajib diisi!', 'error'); return; }

  const barang = getBarangById(barangId);
  if (!barang || barang.stok < qty) {
    showToast('Stok tidak mencukupi!', 'error');
    return;
  }

  const obj = {
    noInvoice:  document.getElementById('keluar-invoice').value.trim() || `INV-${Date.now()}`,
    tanggal,
    barangId,
    barangNama: barang.nama,
    satuan:     barang.satuan,
    pelanggan:  document.getElementById('keluar-pelanggan').value.trim(),
    qty,
    harga:      parseFloat(document.getElementById('keluar-harga').value) || 0,
    keterangan: document.getElementById('keluar-keterangan').value.trim(),
  };

  const result = tambahKeluar(obj);
  if (result.error) { showToast(result.error, 'error'); return; }

  tutupModal();
  renderTabelKeluar();
  isiSelectBarang('keluar-barang');
  showToast(`Penjualan ${qty} ${barang.satuan} ${barang.nama} berhasil dicatat.`, 'success');

  if (result.warning) {
    setTimeout(() => showToast(result.warning, 'warning'), 1000);
  }
}

/* ---- Hapus ---- */
let hapusKeluarTargetId = null;

function hapusKeluarUI(id) {
  const list = getAllKeluar();
  const trx  = list.find(t => t.id === id);
  hapusKeluarTargetId = id;
  document.getElementById('hapus-keluar-nama').textContent = trx ? trx.barangNama : '';
  document.getElementById('modal-hapus-keluar').style.display = 'flex';
}

function konfirmasiHapusKeluar() {
  if (!hapusKeluarTargetId) return;
  hapusKeluar(hapusKeluarTargetId);
  hapusKeluarTargetId = null;
  document.getElementById('modal-hapus-keluar').style.display = 'none';
  renderTabelKeluar();
  isiSelectBarang('keluar-barang');
  showToast('Transaksi dihapus & stok dikembalikan.', 'warning');
}

document.addEventListener('DOMContentLoaded', initKeluar);
