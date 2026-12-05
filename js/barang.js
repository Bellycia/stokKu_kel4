/* =============================================
   BARANG.JS – Logika halaman Manajemen Barang
   ============================================= */

let hapusTargetId = null;

function initBarang() {
  renderTabelBarang();
  isiKategoriFilter();
  isiKategoriDatalist();
}

/* ---- Render Tabel ---- */
function renderTabelBarang(list) {
  const data  = list || getAllBarang();
  const tbody = document.getElementById('tbody-barang');
  if (!tbody) return;

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" class="empty-state">Belum ada data barang.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map((b, i) => {
    const status = getStatusBadge(b);
    return `
      <tr>
        <td><code style="font-size:12px;">${b.kode || '-'}</code></td>
        <td><strong>${b.nama}</strong><br><small style="color:var(--text-muted)">${b.deskripsi || ''}</small></td>
        <td>${b.kategori || '-'}</td>
        <td style="font-weight:700; font-size:15px;">${b.stok}</td>
        <td>${b.minStok}</td>
        <td>${b.satuan || '-'}</td>
        <td>${formatRupiah(b.hargaBeli)}</td>
        <td>${formatRupiah(b.hargaJual)}</td>
        <td style="font-size:12px;">${b.supplier || '-'}</td>
        <td>${status}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon btn-edit" onclick="bukaModalEdit('${b.id}')" title="Edit"><i class="ic" data-ic="edit"></i></button>
            <button class="btn-icon btn-delete" onclick="bukaModalHapus('${b.id}', '${b.nama.replace(/'/g, "\\'")}')" title="Hapus"><i class="ic" data-ic="trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function getStatusBadge(b) {
  if (b.stok === 0)             return '<span class="badge badge-red"><i class="ic" data-ic="xcircle"></i> Habis</span>';
  if (b.stok <= b.minStok)      return '<span class="badge badge-orange"><i class="ic" data-ic="alert"></i> Menipis</span>';
  return '<span class="badge badge-green"><i class="ic" data-ic="checkcircle"></i> Aman</span>';
}

/* ---- Filter ---- */
function filterBarang() {
  const q         = document.getElementById('search-barang').value.toLowerCase();
  const kategori  = document.getElementById('filter-kategori').value;
  const stokStatus = document.getElementById('filter-stok').value;
  let data = getAllBarang();

  if (q) data = data.filter(b => b.nama.toLowerCase().includes(q) || (b.kode||'').toLowerCase().includes(q));
  if (kategori) data = data.filter(b => b.kategori === kategori);
  if (stokStatus === 'habis')   data = data.filter(b => b.stok === 0);
  if (stokStatus === 'menipis') data = data.filter(b => b.stok > 0 && b.stok <= b.minStok);
  if (stokStatus === 'aman')    data = data.filter(b => b.stok > b.minStok);

  renderTabelBarang(data);
}

function isiKategoriFilter() {
  const sel  = document.getElementById('filter-kategori');
  if (!sel) return;
  const kats = [...new Set(getAllBarang().map(b => b.kategori).filter(Boolean))];
  sel.innerHTML = '<option value="">Semua Kategori</option>' +
    kats.map(k => `<option value="${k}">${k}</option>`).join('');
}

function isiKategoriDatalist() {
  const dl = document.getElementById('kategori-list');
  if (!dl) return;
  const kats = [...new Set(getAllBarang().map(b => b.kategori).filter(Boolean))];
  dl.innerHTML = kats.map(k => `<option value="${k}">`).join('');
}

/* ---- Modal Tambah ---- */
function bukaModalTambah() {
  document.getElementById('modal-title').textContent = 'Tambah Barang Baru';
  document.getElementById('edit-index').value = '-1';
  bersihkanForm();
  document.getElementById('modal-barang').style.display = 'flex';
}

/* ---- Modal Edit ---- */
function bukaModalEdit(id) {
  const b = getBarangById(id);
  if (!b) return;
  document.getElementById('modal-title').textContent = 'Edit Barang';
  document.getElementById('edit-index').value = id;

  document.getElementById('form-kode').value      = b.kode || '';
  document.getElementById('form-nama').value      = b.nama || '';
  document.getElementById('form-kategori').value  = b.kategori || '';
  document.getElementById('form-satuan').value    = b.satuan || '';
  document.getElementById('form-stok').value      = b.stok || 0;
  document.getElementById('form-min-stok').value  = b.minStok || 5;
  document.getElementById('form-harga-beli').value = b.hargaBeli || 0;
  document.getElementById('form-harga-jual').value = b.hargaJual || 0;
  document.getElementById('form-supplier').value  = b.supplier || '';
  document.getElementById('form-deskripsi').value = b.deskripsi || '';

  document.getElementById('modal-barang').style.display = 'flex';
}

/* ---- Modal Hapus ---- */
function bukaModalHapus(id, nama) {
  hapusTargetId = id;
  document.getElementById('hapus-nama').textContent = nama;
  document.getElementById('modal-hapus').style.display = 'flex';
}

function konfirmasiHapus() {
  if (!hapusTargetId) return;
  hapusBarang(hapusTargetId);
  hapusTargetId = null;
  document.getElementById('modal-hapus').style.display = 'none';
  renderTabelBarang();
  isiKategoriFilter();
  showToast('Barang berhasil dihapus.', 'success');
}

/* ---- Simpan ---- */
function simpanBarang() {
  const nama = document.getElementById('form-nama').value.trim();
  if (!nama) { showToast('Nama barang wajib diisi!', 'error'); return; }

  const obj = {
    kode:       document.getElementById('form-kode').value.trim(),
    nama,
    kategori:   document.getElementById('form-kategori').value.trim(),
    satuan:     document.getElementById('form-satuan').value.trim(),
    stok:       parseInt(document.getElementById('form-stok').value) || 0,
    minStok:    parseInt(document.getElementById('form-min-stok').value) || 5,
    hargaBeli:  parseFloat(document.getElementById('form-harga-beli').value) || 0,
    hargaJual:  parseFloat(document.getElementById('form-harga-jual').value) || 0,
    supplier:   document.getElementById('form-supplier').value.trim(),
    deskripsi:  document.getElementById('form-deskripsi').value.trim(),
  };

  const editId = document.getElementById('edit-index').value;
  if (editId && editId !== '-1') {
    updateBarang(editId, obj);
    showToast(`Barang "${nama}" berhasil diperbarui.`, 'success');
  } else {
    tambahBarang(obj);
    showToast(`Barang "${nama}" berhasil ditambahkan.`, 'success');
  }

  tutupModal();
  renderTabelBarang();
  isiKategoriFilter();
  isiKategoriDatalist();
}

function bersihkanForm() {
  ['form-kode','form-nama','form-kategori','form-satuan','form-supplier','form-deskripsi'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('form-stok').value     = '0';
  document.getElementById('form-min-stok').value = '5';
  document.getElementById('form-harga-beli').value = '0';
  document.getElementById('form-harga-jual').value = '0';
}

function tutupModal() {
  document.getElementById('modal-barang').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', initBarang);
