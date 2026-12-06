/* Azure Coast - Authentication module (login, register, session helpers)

   Backend contract (POST form-data -> JSON):
   login_action.php     in: email, password
                        out: { success, message, user: { id, name, email } }
   register_action.php  in: name, email, phone, password, confirm_password
                        out: { success, message }
   logout_action.php           (optional) out: { success }

   Use from any page:  Auth.isLoggedIn()  Auth.getUser()  Auth.requireAuth()  Auth.logout()
*/
(() => {
  /* ---------- Configuration: change paths here only ---------- */
  const CONFIG = {
    API_BASE: new URL('../backend/auth/', location.href).href,   // works at the site root or inside a sub-folder
    LOGIN: 'login_action.php',
    REGISTER: 'register_action.php',
    LOGOUT: 'logout_action.php',
    HOME_PAGE: 'index.html',
    LOGIN_PAGE: 'login.html',
    STORAGE_KEY: 'azure_user'
  };

  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);

  /* ---------- Session helpers ---------- */
  const Auth = {
    config: CONFIG,
    getUser() {
      try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)); } catch { return null; }
    },
    isLoggedIn() { return !!this.getUser(); },
    requireAuth() {
      if (this.isLoggedIn()) return true;
      const page = location.pathname.split('/').pop() + location.search;
      location.href = CONFIG.LOGIN_PAGE + '?next=' + encodeURIComponent(page);
      return false;
    },
    async logout() {
      try { await fetch(CONFIG.API_BASE + CONFIG.LOGOUT, { method: 'POST', credentials: 'same-origin' }); } catch {}
      localStorage.removeItem(CONFIG.STORAGE_KEY);
      location.href = CONFIG.LOGIN_PAGE;
    }
  };
  window.Auth = Auth;

  /* ---------- UI + API helpers ---------- */
  const show = (text, type = '') => {
    const m = $('msg');
    if (m) { m.textContent = text; m.className = 'msg ' + type; }
  };

  async function send(endpoint, body) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);   // slow tunnels: don't wait forever
    let res;
    try {
      res = await fetch(CONFIG.API_BASE + endpoint, {
        method: 'POST', body, credentials: 'same-origin', signal: ctrl.signal,
        headers: { 'Accept': 'application/json', 'ngrok-skip-browser-warning': '1' }
      });
    } catch (e) {
      throw new Error(e.name === 'AbortError'
        ? 'The server took too long to answer. Try again.'
        : 'Cannot reach the server. Check your connection and try again.');
    } finally { clearTimeout(timer); }
    const data = await res.json().catch(() => null);
    if (!data) throw new Error('Server error (' + res.status + '). Try again in a moment.');
    if (!res.ok || !data.success) throw new Error(data.message || 'Something went wrong. Please try again.');
    return data;
  }

  /* ---------- Validation (each rule returns true or an error message) ---------- */
  const rules = {
    name: v => v.trim().length >= 3 || 'Enter your full name (at least 3 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter a valid email address, like name@example.com.',
    phone: v => /^\+?\d{10,14}$/.test(v.trim()) || 'Enter a valid phone number using 10 to 14 digits.',
    password: v => (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use a password with at least 8 characters, including a letter and a number.'
  };
  const firstError = list => list.find(r => r !== true) || null;

  function bind(formId, endpoint, validate, onSuccess) {
    const form = $(formId);
    if (!form) return;
    // buttons start disabled: a tap before this script loads must not submit the form natively
    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const body = new FormData(form);
      body.set('email', body.get('email').trim());
      const error = validate(Object.fromEntries(body));
      if (error) return show(error, 'err');

      const btn = submit, label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Please wait...'; show('');
      try { onSuccess(await send(endpoint, body)); }
      catch (err) { show(err.message, 'err'); }
      finally { btn.disabled = false; btn.textContent = label; }
    });
  }

  /* ---------- Login ---------- */
  bind('loginForm', CONFIG.LOGIN,
    d => firstError([rules.email(d.email), d.password ? true : 'Enter your password.']),
    data => {
      try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data.user || {})); } catch {} // blocked storage must not stop the redirect
      const next = params.get('next');
      const safe = next && /^[\w\-./?=&]+$/.test(next) && !next.startsWith('//'); // same-site paths only
      location.replace(safe ? next : CONFIG.HOME_PAGE);
    });

  /* ---------- Register ---------- */
  bind('registerForm', CONFIG.REGISTER,
    d => firstError([
      rules.name(d.name), rules.email(d.email), rules.phone(d.phone), rules.password(d.password),
      d.password === d.confirm_password || 'Passwords do not match. Retype them and try again.'
    ]),
    data => {
      show(data.message || 'Account created. Taking you to the login page...', 'ok');
      setTimeout(() => { location.href = CONFIG.LOGIN_PAGE + '?registered=1'; }, 1200);
    });

  if (params.get('registered')) show('Account created. Log in to continue.', 'ok');

  /* ---------- Show / hide password ---------- */
  document.querySelectorAll('[data-eye]').forEach(btn => btn.addEventListener('click', () => {
    const input = btn.previousElementSibling, hidden = input.type === 'password';
    input.type = hidden ? 'text' : 'password';
    btn.textContent = hidden ? 'Hide' : 'Show';
  }));

  /* ---------- Background video: start it after the page is ready so it never slows the login ---------- */
  window.addEventListener('load', () => {
    const v = document.querySelector('video[data-src]');
    if (v) { v.src = v.dataset.src; v.play().catch(() => {}); }
  });
})();
