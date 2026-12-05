/* =============================================
   LAPORAN.JS – Halaman Laporan & Analitik
   ============================================= */

let tabAktif = 'penjualan';

function initLaporan() {
  setBulanIni();
  muatLaporan();
}

/* ---- Helper tanggal ---- */
function setHariIni() {
  const h = hariIni();
  document.getElementById('lap-dari').value   = h;
  document.getElementById('lap-sampai').value = h;
  muatLaporan();
}

function setMingguIni() {
  const now   = new Date();
  const day   = now.getDay(); // 0=Sun
  const mon   = new Date(now);
  mon.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  document.getElementById('lap-dari').value   = mon.toISOString().split('T')[0];
  document.getElementById('lap-sampai').value = hariIni();
  muatLaporan();
}

function setBulanIni() {
  const now = new Date();
  const awal = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  document.getElementById('lap-dari').value   = awal;
  document.getElementById('lap-sampai').value = hariIni();
  muatLaporan();
}

/* ---- Ganti Tab ---- */
function gantaTab(tab, btn) {
  tabAktif = tab;
  document.querySelectorAll('.tab-content').forEach(el => el.style.display = 'none');
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${tab}`).style.display = 'block';
  btn.classList.add('active');
  muatLaporan();
}

/* ---- Muat Laporan ---- */
function muatLaporan() {
  const dari   = document.getElementById('lap-dari').value;
  const sampai = document.getElementById('lap-sampai').value;

  if (tabAktif === 'penjualan') muatPenjualan(dari, sampai);
  if (tabAktif === 'pembelian') muatPembelian(dari, sampai);
  if (tabAktif === 'stok')      muatStok();
  if (tabAktif === 'terlaris')  muatTerlaris(dari, sampai);
}

/* ---- TAB PENJUALAN ---- */
function muatPenjualan(dari, sampai) {
  const data  = getLaporanPenjualan(dari, sampai);
  const tbody = document.getElementById('tbody-lap-penjualan');

  const totalQty        = data.reduce((s, t) => s + t.qty, 0);
  const totalPendapatan = data.reduce((s, t) => s + t.total, 0);

  document.getElementById('lap-total-trx').textContent        = data.length;
  document.getElementById('lap-total-pendapatan').textContent = formatRupiah(totalPendapatan);
  document.getElementById('lap-total-qty').textContent        = totalQty;

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada data pada periode ini.</td></tr>';
    return;
  }

  tbody.innerHTML = data.slice().reverse().map(t => `
    <tr>
      <td>${formatTanggal(t.tanggal)}</td>
      <td><code style="font-size:11px;">${t.noInvoice || '-'}</code></td>
      <td><strong>${t.barangNama}</strong></td>
      <td>${t.pelanggan || '-'}</td>
      <td>${t.qty}</td>
      <td>${formatRupiah(t.harga)}</td>
      <td style="font-weight:700; color:var(--success);">${formatRupiah(t.total)}</td>
    </tr>
  `).join('');
}

/* ---- TAB PEMBELIAN ---- */
function muatPembelian(dari, sampai) {
  const data  = getLaporanPembelian(dari, sampai);
  const tbody = document.getElementById('tbody-lap-pembelian');

  const totalBiaya = data.reduce((s, t) => s + t.total, 0);
  document.getElementById('lap-total-beli').textContent = data.length;
  document.getElementById('lap-total-biaya').textContent = formatRupiah(totalBiaya);

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada data pada periode ini.</td></tr>';
    return;
  }

  tbody.innerHTML = data.slice().reverse().map(t => `
    <tr>
      <td>${formatTanggal(t.tanggal)}</td>
      <td><code style="font-size:11px;">${t.noNota || '-'}</code></td>
      <td><strong>${t.barangNama}</strong></td>
      <td>${t.supplier || '-'}</td>
      <td>${t.qty}</td>
      <td>${formatRupiah(t.harga)}</td>
      <td style="font-weight:700; color:var(--danger);">${formatRupiah(t.total)}</td>
    </tr>
  `).join('');
}

/* ---- TAB STOK ---- */
function muatStok() {
  const data  = getAllBarang();
  const tbody = document.getElementById('tbody-lap-stok');
  let nilaiTotal = 0;

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Belum ada barang.</td></tr>';
    document.getElementById('lap-nilai-stok').textContent = formatRupiah(0);
    return;
  }

  tbody.innerHTML = data.map(b => {
    const nilai = b.stok * (b.hargaBeli || 0);
    nilaiTotal += nilai;
    let status;
    if (b.stok === 0)             status = '<span class="badge badge-red"><i class="ic" data-ic="xcircle"></i> Habis</span>';
    else if (b.stok <= b.minStok) status = '<span class="badge badge-orange"><i class="ic" data-ic="alert"></i> Menipis</span>';
    else                          status = '<span class="badge badge-green"><i class="ic" data-ic="checkcircle"></i> Aman</span>';
    return `
      <tr>
        <td><code style="font-size:11px;">${b.kode || '-'}</code></td>
        <td><strong>${b.nama}</strong></td>
        <td>${b.kategori || '-'}</td>
        <td style="font-size:16px; font-weight:700;">${b.stok} <small style="font-size:11px;color:var(--text-muted)">${b.satuan}</small></td>
        <td>${b.minStok}</td>
        <td>${status}</td>
        <td>${formatRupiah(nilai)}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('lap-nilai-stok').textContent = formatRupiah(nilaiTotal);
}

/* ---- TAB TERLARIS ---- */
function muatTerlaris(dari, sampai) {
  const data  = getBarangTerlaris(dari, sampai);
  const tbody = document.getElementById('tbody-terlaris');

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada transaksi pada periode ini.</td></tr>';
    return;
  }

  tbody.innerHTML = data.slice(0, 20).map((b, i) => {
    let rankBadge;
    if (i === 0)      rankBadge = '<span class="rank-badge gold">1</span>';
    else if (i === 1) rankBadge = '<span class="rank-badge silver">2</span>';
    else if (i === 2) rankBadge = '<span class="rank-badge bronze">3</span>';
    else              rankBadge = `<span class="rank-badge">${i+1}</span>`;
    return `
      <tr>
        <td>${rankBadge}</td>
        <td><strong>${b.nama}</strong></td>
        <td style="font-weight:700;">${b.totalQty}</td>
        <td style="font-weight:700; color:var(--success);">${formatRupiah(b.totalNilai)}</td>
      </tr>
    `;
  }).join('');
}

/* ---- Export CSV ---- */
function exportCSV() {
  const dari   = document.getElementById('lap-dari').value;
  const sampai = document.getElementById('lap-sampai').value;
  let csv = '', filename = 'laporan';

  if (tabAktif === 'penjualan') {
    const data = getLaporanPenjualan(dari, sampai);
    csv = 'Tanggal,No Invoice,Barang,Pelanggan,Qty,Harga,Total\n' +
      data.map(t => `${t.tanggal},${t.noInvoice},${t.barangNama},${t.pelanggan||''},${t.qty},${t.harga},${t.total}`).join('\n');
    filename = 'laporan-penjualan';
  } else if (tabAktif === 'pembelian') {
    const data = getLaporanPembelian(dari, sampai);
    csv = 'Tanggal,No Nota,Barang,Supplier,Qty,Harga,Total\n' +
      data.map(t => `${t.tanggal},${t.noNota},${t.barangNama},${t.supplier||''},${t.qty},${t.harga},${t.total}`).join('\n');
    filename = 'laporan-pembelian';
  } else if (tabAktif === 'stok') {
    const data = getAllBarang();
    csv = 'Kode,Nama,Kategori,Stok,Min Stok,Satuan,Harga Beli,Nilai Stok\n' +
      data.map(b => `${b.kode||''},${b.nama},${b.kategori||''},${b.stok},${b.minStok},${b.satuan||''},${b.hargaBeli||0},${b.stok*(b.hargaBeli||0)}`).join('\n');
    filename = 'rekap-stok';
  } else {
    const data = getBarangTerlaris(dari, sampai);
    csv = 'Rank,Nama Barang,Total Terjual,Total Pendapatan\n' +
      data.map((b, i) => `${i+1},${b.nama},${b.totalQty},${b.totalNilai}`).join('\n');
    filename = 'barang-terlaris';
  }

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `${filename}-${dari}-sd-${sampai}.csv`;
  a.click();
  showToast('File CSV berhasil diunduh!', 'success');
}

/* ---- Cetak ---- */
function cetakLaporan() {
  window.print();
}

document.addEventListener('DOMContentLoaded', initLaporan);
