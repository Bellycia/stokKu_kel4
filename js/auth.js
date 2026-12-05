/* =============================================
   AUTH.JS – Sesi masuk/keluar (sisi browser)
   Dimuat di <head> semua halaman. Halaman login memakai
   <html data-public> agar tidak dialihkan.
   ============================================= */

const SESSION_KEY = 'stokku_session';
const USERS_KEY   = 'stokku_users';

function authBase() { return location.pathname.includes('/pages/') ? '../' : ''; }

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
}

function requireLogin() {
  if (!getSession()) location.replace(authBase() + 'login.html');
}

function logoutNow() {
  localStorage.removeItem(SESSION_KEY);
  location.replace(authBase() + 'login.html?keluar=1');
}

/* Hash password (SHA-256; cadangan sederhana bila crypto.subtle tidak ada) */
async function hashPassword(username, password) {
  const text = 'stokku:' + username + ':' + password;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return 'x' + h.toString(16);
}

if (!document.documentElement.hasAttribute('data-public')) requireLogin();
