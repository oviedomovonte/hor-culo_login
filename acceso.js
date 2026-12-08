// Horáculo · Acceso (demo: el inicio de sesión es simulado)
(() => {
  const $ = id => document.getElementById(id);
  const card = $('card'), form = $('form'), email = $('email'), pw = $('password');
  const err = $('error'), submit = $('submit'), toggle = $('toggle'), forgot = $('forgot');
  let mode = new URLSearchParams(location.search).get('modo') === 'registro' ? 'signup' : 'login';
  let timer;

  const copy = {
    login:  { aria: 'Iniciar sesión', eyebrow: '¡Qué gusto verte!', title: 'Entra a Horáculo.', lede: 'Tu tablero te espera tal como lo dejaste.', cta: 'Iniciar sesión', busy: 'Entrando…', q: '¿Primera vez aquí?', a: 'Crea tu cuenta gratis', ph: 'Tu contraseña', ac: 'current-password' },
    signup: { aria: 'Crear cuenta', eyebrow: 'Gratis hasta 10 personas', title: 'Crea tu cuenta.', lede: 'Sin tarjeta. Invita a tu equipo cuando quieras.', cta: 'Crear cuenta gratis', busy: 'Creando tu cuenta…', q: '¿Ya tienes cuenta?', a: 'Inicia sesión', ph: 'Mínimo 8 caracteres', ac: 'new-password' }
  };

  function render() {
    const c = copy[mode];
    card.setAttribute('aria-label', c.aria);
    $('eyebrow').textContent = c.eyebrow;
    $('title').textContent = c.title;
    $('lede').textContent = c.lede;
    submit.textContent = c.cta;
    $('switch-q').textContent = c.q;
    $('switch').textContent = c.a;
    pw.placeholder = c.ph;
    pw.autocomplete = c.ac;
    forgot.hidden = mode !== 'login';
  }

  function showError(msg) { err.textContent = msg; err.hidden = !msg; }

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  }

  function finish() {
    showError('');
    submit.disabled = true;
    submit.textContent = copy[mode].busy;
    timer = setTimeout(() => {
      const raw = (email.value.split('@')[0] || '').split(/[._-]/)[0];
      const name = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
      $('done-title').textContent = name ? `${greeting()}, ${name}.` : `${greeting()}.`;
      $('view-form').hidden = true;
      $('view-done').hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { $('bar').style.width = '100%'; }));
    }, 900);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) return showError('Revisa tu correo: parece que le falta algo.');
    if (mode === 'signup' && pw.value.length < 8) return showError('Tu contraseña necesita al menos 8 caracteres.');
    if (!pw.value) return showError('Escribe tu contraseña para continuar.');
    finish();
  });

  [email, pw].forEach(i => i.addEventListener('input', () => showError('')));

  toggle.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Ocultar' : 'Mostrar';
    toggle.setAttribute('aria-pressed', String(show));
  });

  forgot.addEventListener('click', e => {
    e.preventDefault();
    showError(email.value.includes('@') ? `Te enviamos un enlace a ${email.value}.` : 'Escribe tu correo y te mandamos un enlace para cambiarla.');
  });

  $('switch').addEventListener('click', e => {
    e.preventDefault();
    mode = mode === 'login' ? 'signup' : 'login';
    showError('');
    render();
  });

  document.querySelectorAll('[data-sso]').forEach(b => b.addEventListener('click', finish));

  $('reset').addEventListener('click', e => {
    e.preventDefault();
    clearTimeout(timer);
    pw.value = '';
    submit.disabled = false;
    $('bar').style.width = '0';
    $('view-done').hidden = true;
    $('view-form').hidden = false;
    render();
  });

  render();
})();
