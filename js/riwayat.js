/* =============================================
   RIWAYAT.JS – Riwayat Pergerakan Stok
   ============================================= */

function initRiwayat() {
  // Saat halaman load, kosongkan filter tanggal & tampilkan semua data
  document.getElementById('filter-dari').value    = '';
  document.getElementById('filter-sampai').value  = '';
  document.getElementById('filter-jenis').value   = '';
  document.getElementById('search-riwayat').value = '';
  renderTabelRiwayat(getAllRiwayat());
}

function renderTabelRiwayat(list) {
  const tbody = document.getElementById('tbody-riwayat');
  if (!tbody) return;

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-state">Belum ada riwayat stok.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(r => {
    const badge = r.jenis === 'masuk'
      ? '<span class="badge badge-green"><i class="ic" data-ic="inbox"></i> Masuk</span>'
      : '<span class="badge badge-orange"><i class="ic" data-ic="outbox"></i> Keluar</span>';
    const diff    = r.stokSesudah - r.stokSebelum;
    const diffStr = diff >= 0
      ? `<span style="color:var(--success)">+${diff}</span>`
      : `<span style="color:var(--danger)">${diff}</span>`;
    return `
      <tr>
        <td>${formatTanggal(r.tanggal)}</td>
        <td>${badge}</td>
        <td><code style="font-size:11px;">${r.noRef || '-'}</code></td>
        <td><strong>${r.barangNama}</strong></td>
        <td>${diffStr}</td>
        <td>${r.stokSebelum}</td>
        <td style="font-weight:700;">${r.stokSesudah}</td>
        <td style="font-size:12px; color:var(--text-muted);">${r.keterangan || '-'}</td>
        <td>
          <button class="btn-icon btn-delete" onclick="bukaModalHapusRiwayat('${r.id}', '${r.barangNama.replace(/'/g, "\\'")}', '${r.jenis}')" title="Hapus"><i class="ic" data-ic="trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterRiwayat() {
  const dari   = document.getElementById('filter-dari').value;
  const sampai = document.getElementById('filter-sampai').value;
  const jenis  = document.getElementById('filter-jenis').value;
  const q      = document.getElementById('search-riwayat').value.toLowerCase().trim();

  let data = getAllRiwayat();
  if (dari)   data = data.filter(r => r.tanggal >= dari);
  if (sampai) data = data.filter(r => r.tanggal <= sampai);
  if (jenis)  data = data.filter(r => r.jenis === jenis);
  if (q)      data = data.filter(r => r.barangNama.toLowerCase().includes(q));
  renderTabelRiwayat(data);
}

function resetFilter() {
  document.getElementById('filter-dari').value    = '';
  document.getElementById('filter-sampai').value  = '';
  document.getElementById('filter-jenis').value   = '';
  document.getElementById('search-riwayat').value = '';
  renderTabelRiwayat(getAllRiwayat());
}

/* ---- Hapus Riwayat ---- */
let hapusRiwayatTargetId = null;

function bukaModalHapusRiwayat(id, nama, jenis) {
  hapusRiwayatTargetId = id;
  const jenisLabel = jenis === 'masuk' ? 'Masuk' : 'Keluar';
  document.getElementById('hapus-riwayat-info').textContent = `${jenisLabel} – ${nama}`;
  document.getElementById('modal-hapus-riwayat').style.display = 'flex';
}

function konfirmasiHapusRiwayat() {
  if (!hapusRiwayatTargetId) return;
  hapusRiwayatById(hapusRiwayatTargetId);
  hapusRiwayatTargetId = null;
  document.getElementById('modal-hapus-riwayat').style.display = 'none';
  filterRiwayat();
  showToast('Riwayat berhasil dihapus.', 'success');
}

document.addEventListener('DOMContentLoaded', initRiwayat);
