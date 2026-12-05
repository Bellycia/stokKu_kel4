/* =============================================
   DASHBOARD.JS – Logika halaman Dashboard
   ============================================= */

function initDashboard() {
  // Tanggal hari ini
  const el = document.getElementById('today-date');
  if (el) el.textContent = new Date().toLocaleDateString('id-ID', {
    weekday:'long', day:'numeric', month:'long', year:'numeric'
  });

  renderSummaryCards();
  renderAlertMenipis();
  renderTerlaris();
  renderChartStok();
  renderTransaksiTerbaru();
}

function renderSummaryCards() {
  const barang  = getAllBarang();
  const hari    = hariIni();
  const masuk   = getAllMasuk().filter(t => t.tanggal === hari);
  const keluar  = getAllKeluar().filter(t => t.tanggal === hari);
  const menipis = getBarangMenipis();

  document.getElementById('total-barang').textContent   = barang.length;
  document.getElementById('masuk-hari-ini').textContent  = masuk.length;
  document.getElementById('keluar-hari-ini').textContent = keluar.length;
  document.getElementById('stok-menipis').textContent   = menipis.length;
}

function renderAlertMenipis() {
  const container = document.getElementById('alert-section');
  if (!container) return;
  const menipis = getBarangMenipis();
  if (menipis.length === 0) { container.innerHTML = ''; return; }

  container.innerHTML = menipis.map(b => {
    const cls = b.stok === 0 ? 'stok-alert-item habis' : 'stok-alert-item';
    const ikon = b.stok === 0 ? '<i class="ic" data-ic="xcircle"></i>' : '<i class="ic" data-ic="alert"></i>';
    const teks = b.stok === 0
      ? `<strong>${b.nama}</strong> – Stok HABIS!`
      : `<strong>${b.nama}</strong> – Stok menipis: ${b.stok} ${b.satuan} (Min: ${b.minStok})`;
    return `<div class="${cls}">${ikon} ${teks}</div>`;
  }).join('');
}

function renderTerlaris() {
  const hari    = hariIni();
  const terlaris = getBarangTerlaris(hari, hari);
  const el = document.getElementById('list-terlaris');
  if (!el) return;

  if (terlaris.length === 0) {
    el.innerHTML = '<li class="empty-state">Belum ada transaksi hari ini.</li>';
    return;
  }
  el.innerHTML = terlaris.slice(0,5).map((b, i) => `
    <li class="terlaris-item">
      <span class="terlaris-rank">${i+1}</span>
      <span class="terlaris-nama">${b.nama}</span>
      <span class="terlaris-qty">${b.totalQty} terjual</span>
    </li>
  `).join('');
}

function renderChartStok() {
  const container = document.getElementById('chart-stok');
  if (!container) return;
  const barang = getAllBarang().sort((a,b) => b.stok - a.stok).slice(0, 5);
  if (barang.length === 0) { container.innerHTML = '<p class="empty-inline">Belum ada barang.</p>'; return; }

  const max = Math.max(...barang.map(b => b.stok), 1);
  container.innerHTML = barang.map(b => {
    const pct = Math.round((b.stok / max) * 100);
    const tone = b.stok === 0 ? 'habis' : b.stok <= b.minStok ? 'menipis' : '';
    return `
      <div class="bar-item">
        <span class="bar-label" title="${b.nama}">${b.nama}</span>
        <div class="bar-track">
          <div class="bar-fill ${tone}" style="width:${pct}%;"></div>
        </div>
        <span class="bar-qty">${b.stok}</span>
      </div>
    `;
  }).join('');
}

function renderTransaksiTerbaru() {
  const tbody = document.getElementById('tbody-transaksi-recent');
  if (!tbody) return;

  const masuk  = getAllMasuk().map(t => ({ ...t, jenis: 'Masuk', pihak: t.supplier || '-' }));
  const keluar = getAllKeluar().map(t => ({ ...t, jenis: 'Keluar', pihak: t.pelanggan || '-' }));
  const all    = [...masuk, ...keluar]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 8);

  if (all.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada transaksi.</td></tr>';
    return;
  }

  tbody.innerHTML = all.map(t => {
    const badge = t.jenis === 'Masuk'
      ? '<span class="badge badge-green"><i class="ic" data-ic="inbox"></i> Masuk</span>'
      : '<span class="badge badge-orange"><i class="ic" data-ic="outbox"></i> Keluar</span>';
    return `
      <tr>
        <td>${formatTanggal(t.tanggal)}</td>
        <td>${badge}</td>
        <td>${t.barangNama || '-'}</td>
        <td class="num">${t.qty}</td>
        <td class="muted">${t.pihak}</td>
      </tr>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', initDashboard);
