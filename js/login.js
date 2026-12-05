/* =============================================
   LOGIN.JS – Masuk, daftar, dan pergantian panel
   Catatan: akun disimpan di browser (localStorage), cocok untuk
   tugas/demo. Untuk produksi, autentikasi harus lewat server.
   ============================================= */

(function () {
  const card = document.getElementById('auth-card');
  const panels = { login: document.getElementById('panel-login'), signup: document.getElementById('panel-signup') };
  const blocks = { login: document.getElementById('ov-welcome'), signup: document.getElementById('ov-hello') };

  /* ---- Pengguna ---- */
  const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; } };
  const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));

  function masuk(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username, nama: user.nama, masuk: Date.now() }));
    location.href = 'index.html';
  }

  /* ---- Pergantian panel ---- */
  function setMode(mode, focus = true) {
    card.dataset.mode = mode;
    const other = mode === 'login' ? 'signup' : 'login';
    panels[mode].inert = false;      panels[other].inert = true;
    blocks[mode].inert = true;       blocks[other].inert = false;
    document.getElementById('login-error').textContent = '';
    document.getElementById('signup-error').textContent = '';
    history.replaceState(null, '', mode === 'signup' ? '#daftar' : location.pathname + location.search);
    if (focus) setTimeout(() => panels[mode].querySelector('input').focus(), 450);
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.go)));

  /* ---- Tampilkan / sembunyikan password ---- */
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      btn.innerHTML = icon(show ? 'eyeoff' : 'eye');
    });
  });

  /* ---- Form masuk ---- */
  document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('login-error');
    const username = document.getElementById('login-username').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;
    if (!username || !password) { err.textContent = 'Isi username dan password.'; return; }

    const btn = e.submitter || e.target.querySelector('.auth-submit');
    btn.disabled = true;
    const user = getUsers().find(u => u.username === username);
    const hash = await hashPassword(username, password);
    btn.disabled = false;

    if (!user || user.hash !== hash) { err.textContent = 'Username atau password salah.'; return; }
    masuk(user);
  });

  /* ---- Form daftar ---- */
  document.getElementById('form-signup').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('signup-error');
    const nama = document.getElementById('signup-nama').value.trim();
    const username = document.getElementById('signup-username').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;

    if (!nama || !username || !password) { err.textContent = 'Lengkapi semua kolom.'; return; }
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) { err.textContent = 'Username 3–20 karakter: huruf, angka, titik, atau garis bawah.'; return; }
    if (password.length < 6) { err.textContent = 'Password minimal 6 karakter.'; return; }

    const users = getUsers();
    if (users.some(u => u.username === username)) { err.textContent = 'Username sudah dipakai. Coba yang lain.'; return; }

    const btn = e.submitter || e.target.querySelector('.auth-submit');
    btn.disabled = true;
    const user = { username, nama, hash: await hashPassword(username, password) };
    users.push(user);
    saveUsers(users);
    btn.disabled = false;
    masuk(user);
  });

  /* ---- Lupa password ---- */
  document.getElementById('btn-forgot').addEventListener('click', () =>
    showToast('Reset password belum tersedia. Hubungi admin StokKu.', 'info'));

  /* ---- Awal ---- */
  const params = new URLSearchParams(location.search);
  if (getSession() && !params.has('keluar')) { location.replace('index.html'); return; }

  setMode(location.hash === '#daftar' ? 'signup' : 'login', false);
  if (params.has('keluar')) {
    showToast('Kamu sudah keluar. Sampai jumpa lagi!', 'info');
    history.replaceState(null, '', location.pathname + location.hash);
  }
})();
