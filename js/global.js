/* =============================================
   GLOBAL.JS – Sidebar + fungsi bersama
   ============================================= */

/* ---- Tentukan prefix path (root atau pages/) ---- */
const isRoot = !location.pathname.includes('/pages/');
const PATH   = isRoot ? '' : '../';

/* ---- Ikon (SVG garis, menggantikan emoji) ---- */
const ICONS = {
  box:         '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  inbox:       '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  outbox:      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  download:    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  alert:       '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  home:        '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  history:     '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  clock:       '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  chart:       '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  trophy:      '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  edit:        '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  trash:       '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  xcircle:     '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  checkcircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  info:        '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  save:        '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  print:       '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  x:           '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  menu:        '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  search:      '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  logout:      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  user:        '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock:        '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  eye:         '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:      '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  at:          '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  chevron:     '<path d="m15 18-6-6 6-6"/>',
  bell:        '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  settings:    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  arrow:       '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  pin:         '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>'
};

function icon(name) {
  return `<i class="ic" data-ic="${name}"></i>`;
}

/* Isi <i class="ic" data-ic="..."> dengan SVG. Berjalan otomatis juga untuk konten
   yang dibuat belakangan (tabel, modal, toast) lewat MutationObserver. */
function hydrateIcons(root = document) {
  root.querySelectorAll('i.ic[data-ic]:empty').forEach(el => {
    const path = ICONS[el.dataset.ic];
    if (!path) return;
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  });
}
new MutationObserver(() => hydrateIcons()).observe(document.documentElement, { childList: true, subtree: true });

/* ---- Sidebar kaca: dibuka/ditutup lewat tombol bulat di tepinya ---- */
const OPEN_KEY = 'stokku_sidebar_open';
const sbState = { menu: false, mobile: false };

const isMobileView = () => window.matchMedia('(max-width: 760px)').matches;
const isExpanded   = () => localStorage.getItem(OPEN_KEY) !== '0';   // bawaan: terbuka

function esc(t) {
  return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function initialsOf(nama) {
  return String(nama).trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'U';
}

function renderSidebar() {
  const container = document.getElementById('sidebar-container');
  if (!container) return;

  const p  = PATH;
  const cp = location.pathname;
  const isActive = (href) => (cp.endsWith(href) || cp.endsWith(href.replace('../', ''))) ? 'active' : '';

  const sesi = (typeof getSession === 'function' && getSession()) || { nama: 'Pengguna', username: 'user' };
  const nama = sesi.nama || sesi.username;
  const inisial = initialsOf(nama);

  let menipis = 0;
  try { if (typeof getBarangMenipis === 'function') menipis = getBarangMenipis().length; } catch (e) {}
  const badge = menipis > 0 ? `<span class="nav-badge" title="${menipis} barang stok menipis">${menipis}</span>` : '';

  const item = (href, ic, label, extra = '') => `
      <a href="${p}${href}" class="nav-item ${isActive(href)}" data-label="${label.toLowerCase()}" title="${label}">
        <span class="nav-ic">${icon(ic)}</span><span class="nav-label">${label}</span>${extra}
      </a>`;

  container.innerHTML = `
  <button class="sidebar-toggle" type="button" onclick="toggleMobileSidebar()" aria-label="Buka menu">${icon('menu')}</button>
  <div class="sidebar-backdrop" onclick="toggleMobileSidebar(false)"></div>

  <nav class="sidebar ${isExpanded() && !isMobileView() ? 'open' : ''}" id="sidebar" aria-label="Navigasi utama">
    <div class="sb-head">
      <span class="logo-mark">${icon('box')}</span>
      <div class="sb-title"><h2>StokKu</h2><p>Stok &amp; Transaksi</p></div>
    </div>

    <label class="sb-search" title="Cari menu">
      <span class="nav-ic">${icon('search')}</span>
      <input type="search" id="sb-search" placeholder="Cari menu..." autocomplete="off" aria-label="Cari menu" />
    </label>

    <div class="sb-nav" id="sb-nav">
      <div class="nav-section-label"><span>Utama</span></div>
      ${item('index.html', 'home', 'Dashboard')}
      <div class="nav-section-label"><span>Barang</span></div>
      ${item('pages/barang.html', 'box', 'Manajemen Barang', badge)}
      <div class="nav-section-label"><span>Transaksi</span></div>
      ${item('pages/transaksi-masuk.html', 'inbox', 'Barang Masuk')}
      ${item('pages/transaksi-keluar.html', 'outbox', 'Barang Keluar')}
      <div class="nav-section-label"><span>Analitik</span></div>
      ${item('pages/riwayat.html', 'history', 'Riwayat Stok')}
      ${item('pages/laporan.html', 'chart', 'Laporan')}
      <p class="sb-empty" id="sb-empty" hidden>Menu tidak ditemukan.</p>
    </div>
  </nav>

  <button class="sb-edge" id="sb-edge" type="button" onclick="onSidebarButton()" aria-controls="sidebar" aria-expanded="true" aria-label="Ciutkan sidebar" title="Ciutkan sidebar">${icon('chevron')}</button>

  <div class="modal-overlay" id="modal-logout" style="display:none;" onclick="if(event.target===this) closeLogoutModal()">
    <div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="logout-title">
      <div class="modal-header">
        <h2 id="logout-title">${icon('logout')} Keluar dari StokKu?</h2>
        <button class="btn-close" type="button" onclick="closeLogoutModal()" aria-label="Tutup">${icon('x')}</button>
      </div>
      <div class="modal-body"><p>Kamu perlu masuk lagi untuk membuka data stok.</p></div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" onclick="closeLogoutModal()">Batal</button>
        <button class="btn btn-primary" type="button" onclick="logoutNow()">${icon('logout')} Keluar</button>
      </div>
    </div>
  </div>`;

  initSidebar();
}

function initSidebar() {
  document.body.classList.add('no-transition');

  // Saat sidebar ciut, klik ikon cari akan membukanya lalu fokus ke kolom cari
  document.querySelector('.sb-search').addEventListener('click', () => {
    if (!isMobileView() && !isExpanded()) {
      localStorage.setItem(OPEN_KEY, '1');
      applySidebar();
      setTimeout(() => document.getElementById('sb-search').focus(), 330);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('modal-logout').style.display === 'flex') closeLogoutModal();
    else if (sbState.mobile) toggleMobileSidebar(false);
  });

  document.getElementById('sb-search').addEventListener('input', filterSidebarMenu);
  window.addEventListener('resize', applySidebar);
  applySidebar();
  // aktifkan animasi hanya setelah tampilan awal selesai digambar
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('no-transition')));
}

function applySidebar() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  const mobile = isMobileView();
  const open = mobile ? sbState.mobile : isExpanded();

  sb.classList.toggle('open', open);
  document.body.classList.toggle('sidebar-pinned', open && !mobile);
  document.body.classList.toggle('sidebar-mobile-open', mobile && sbState.mobile);

  const edge = document.getElementById('sb-edge');
  const label = open ? 'Ciutkan sidebar' : 'Buka sidebar';
  edge.setAttribute('aria-expanded', String(open));
  edge.setAttribute('aria-label', label);
  edge.title = label;
}

function onSidebarButton() {
  if (isMobileView()) { toggleMobileSidebar(false); return; }
  localStorage.setItem(OPEN_KEY, isExpanded() ? '0' : '1');
  applySidebar();
}

function toggleMobileSidebar(force) {
  sbState.mobile = typeof force === 'boolean' ? force : !sbState.mobile;
  applySidebar();
}
const toggleSidebar = toggleMobileSidebar;

function toggleUserMenu() { /* menu profil kini ada di topbar */ }

function filterSidebarMenu() {
  const q = document.getElementById('sb-search').value.trim().toLowerCase();
  const nav = document.getElementById('sb-nav');
  let visibleTotal = 0, sectionHasVisible = false, currentLabel = null;

  const items = Array.from(nav.children).filter(el => el.classList.contains('nav-section-label') || el.classList.contains('nav-item'));
  const flush = () => { if (currentLabel) currentLabel.hidden = !sectionHasVisible; };
  items.forEach(el => {
    if (el.classList.contains('nav-section-label')) { flush(); currentLabel = el; sectionHasVisible = false; return; }
    const match = !q || el.dataset.label.includes(q);
    el.hidden = !match;
    if (match) { sectionHasVisible = true; visibleTotal++; }
  });
  flush();
  document.getElementById('sb-empty').hidden = visibleTotal > 0;
}

function openLogoutModal() {
  toggleUserMenu(false);
  document.getElementById('modal-logout').style.display = 'flex';
}
function closeLogoutModal() {
  document.getElementById('modal-logout').style.display = 'none';
}

/* ---- Topbar: notifikasi stok & menu profil ---- */
function renderTopbar() {
  const main = document.querySelector('.main-content');
  if (!main || document.documentElement.hasAttribute('data-public')) return;

  const sesi = getSession() || { nama: 'Pengguna', username: 'user' };
  const nama = sesi.nama || sesi.username;

  let low = [];
  try { if (typeof getBarangMenipis === 'function') low = getBarangMenipis(); } catch (e) {}

  const notif = low.length
    ? low.map(b => `
        <a class="tb-notif" href="${PATH}pages/barang.html">
          <span class="tb-notif-ic ${b.stok === 0 ? 'habis' : ''}">${icon(b.stok === 0 ? 'xcircle' : 'alert')}</span>
          <span><strong>${esc(b.nama)}</strong>
          <small>${b.stok === 0 ? 'Stok habis' : 'Sisa ' + b.stok + ' ' + esc(b.satuan || '') + ' (min. ' + b.minStok + ')'}</small></span>
        </a>`).join('')
    : '<p class="tb-empty">Tidak ada notifikasi.<br>Semua stok aman.</p>';

  const bar = document.createElement('div');
  bar.className = 'topbar';
  bar.innerHTML = `
    <div class="tb-wrap">
      <button class="tb-btn tb-bell" id="tb-bell" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="tb-notif-pop" aria-label="Notifikasi${low.length ? ', ' + low.length + ' baru' : ''}">
        ${icon('bell')}${low.length ? `<span class="tb-dot">${low.length}</span>` : ''}
      </button>
      <div class="tb-pop tb-pop-notif" id="tb-notif-pop" hidden>
        <p class="tb-pop-title">Notifikasi</p>
        ${notif}
      </div>
    </div>
    <div class="tb-wrap">
      <button class="tb-btn tb-profile" id="tb-profile" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="tb-profile-pop" aria-label="Menu profil">
        ${icon('user')}
      </button>
      <div class="tb-pop tb-pop-profile" id="tb-profile-pop" hidden>
        <div class="tb-who"><strong class="js-nama">${esc(nama)}</strong><small>@${esc(sesi.username)}</small></div>
        <button class="tb-item" type="button" onclick="openSettingsModal()">${icon('settings')} Pengaturan</button>
        <button class="tb-item tb-out" type="button" onclick="openLogoutModal()">${icon('logout')} Keluar</button>
      </div>
    </div>`;
  main.prepend(bar);

  const pops = { 'tb-bell': 'tb-notif-pop', 'tb-profile': 'tb-profile-pop' };
  window.closeTopbarPops = () => Object.entries(pops).forEach(([b, p]) => {
    document.getElementById(p).hidden = true;
    document.getElementById(b).setAttribute('aria-expanded', 'false');
  });
  Object.entries(pops).forEach(([b, p]) => {
    document.getElementById(b).addEventListener('click', (e) => {
      e.stopPropagation();
      const open = document.getElementById(p).hidden;
      closeTopbarPops();
      if (typeof toggleUserMenu === 'function') toggleUserMenu(false);
      document.getElementById(p).hidden = !open;
      document.getElementById(b).setAttribute('aria-expanded', String(open));
    });
    document.getElementById(p).addEventListener('click', (e) => e.stopPropagation());
  });
  document.addEventListener('click', closeTopbarPops);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTopbarPops(); });

  renderSettingsModal(sesi);
}

/* ---- Pengaturan akun ---- */
function renderSettingsModal(sesi) {
  const el = document.createElement('div');
  el.className = 'modal-overlay';
  el.id = 'modal-settings';
  el.style.display = 'none';
  el.setAttribute('onclick', 'if(event.target===this) closeSettingsModal()');
  el.innerHTML = `
    <div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <form id="form-settings" novalidate>
        <div class="modal-header">
          <h2 id="settings-title">${icon('settings')} Pengaturan Akun</h2>
          <button class="btn-close" type="button" onclick="closeSettingsModal()" aria-label="Tutup">${icon('x')}</button>
        </div>
        <div class="modal-body">
          <div class="form-grid one-col">
            <div class="form-group"><label for="set-username">Username</label>
              <input type="text" id="set-username" class="readonly-field" readonly /></div>
            <div class="form-group"><label for="set-nama">Nama lengkap</label>
              <input type="text" id="set-nama" autocomplete="name" /></div>
            <div class="form-group"><label for="set-old">Password lama <small>(isi bila ingin mengganti password)</small></label>
              <input type="password" id="set-old" autocomplete="current-password" /></div>
            <div class="form-group"><label for="set-new">Password baru <small>(min. 6 karakter)</small></label>
              <input type="password" id="set-new" autocomplete="new-password" /></div>
          </div>
          <p class="form-error" id="set-error" role="alert"></p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeSettingsModal()">Batal</button>
          <button class="btn btn-primary" type="submit">${icon('save')} Simpan</button>
        </div>
      </form>
    </div>`;
  document.body.appendChild(el);

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.style.display === 'flex') closeSettingsModal(); });
  document.getElementById('form-settings').addEventListener('submit', saveSettings);
}

function openSettingsModal() {
  const sesi = getSession();
  if (!sesi) return;
  if (typeof closeTopbarPops === 'function') closeTopbarPops();
  if (typeof toggleUserMenu === 'function') toggleUserMenu(false);
  document.getElementById('set-username').value = sesi.username;
  document.getElementById('set-nama').value = sesi.nama || '';
  ['set-old', 'set-new'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('set-error').textContent = '';
  document.getElementById('modal-settings').style.display = 'flex';
  document.getElementById('set-nama').focus();
}
function closeSettingsModal() {
  document.getElementById('modal-settings').style.display = 'none';
}

async function saveSettings(e) {
  e.preventDefault();
  const err = document.getElementById('set-error');
  const sesi = getSession();
  const nama = document.getElementById('set-nama').value.trim();
  const oldPw = document.getElementById('set-old').value;
  const newPw = document.getElementById('set-new').value;

  if (!nama) { err.textContent = 'Nama lengkap tidak boleh kosong.'; return; }

  let users = [];
  try { users = JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (x) {}
  const user = users.find(u => u.username === sesi.username);
  if (!user) { err.textContent = 'Akun tidak ditemukan. Silakan keluar lalu masuk lagi.'; return; }

  if (oldPw || newPw) {
    if (!oldPw || !newPw) { err.textContent = 'Isi password lama dan password baru.'; return; }
    if (newPw.length < 6) { err.textContent = 'Password baru minimal 6 karakter.'; return; }
    if (user.hash !== await hashPassword(user.username, oldPw)) { err.textContent = 'Password lama salah.'; return; }
    user.hash = await hashPassword(user.username, newPw);
  }

  user.nama = nama;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, JSON.stringify({ ...sesi, nama }));

  document.querySelectorAll('.js-nama').forEach(n => n.textContent = nama);
  document.querySelectorAll('.js-ini').forEach(n => n.textContent = initialsOf(nama));
  closeSettingsModal();
  showToast(oldPw ? 'Pengaturan dan password berhasil disimpan.' : 'Pengaturan berhasil disimpan.', 'success');
}

/* ---- Toast Notifikasi ---- */
function showToast(msg, type = 'success') {
  let toast = document.getElementById('stokku-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'stokku-toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  const ikon = { success: 'checkcircle', warning: 'alert', error: 'xcircle', info: 'info' };
  toast.className = `toast toast-${ikon[type] ? type : 'info'}`;
  toast.innerHTML = `${icon(ikon[type] || 'info')}<span>${msg}</span>`;

  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  renderSidebar();
  renderTopbar();
  hydrateIcons();
});
