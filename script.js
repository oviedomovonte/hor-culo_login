(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return M ? `${H}h ${M}m` : `${H}h`; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PEOPLE = [
    { n: 'Mariana Castañeda', i: 'MC', a: 'Diseño · 4 tareas', w: [38, 40, 36.5, 22] },
    { n: 'Luis Ángel Treviño', i: 'LT', a: 'Soporte · 6 tareas', w: [40, 41.5, 40, 19] },
    { n: 'Fernanda Ruiz', i: 'FR', a: 'Administración · 3 tareas', w: [32, 35, 33.5, 16.5] },
    { n: 'Jorge Ibarra', i: 'JI', a: 'Operaciones · 5 tareas', w: [44, 39, 42, 20] },
    { n: 'Daniela Ochoa', i: 'DO', a: 'Contabilidad · 2 tareas', w: [30, 36, 34, 15] }
  ];
  const TONES = [{bg:'#D6F2E2',fg:'#1F8A55'},{bg:'#D8E6FB',fg:'#2F6FD6'},{bg:'#FADAD8',fg:'#D2413A'},{bg:'#F8D6EE',fg:'#C2348F'},{bg:'#E4DAFA',fg:'#6C3BDB'}];
  const avStyle = i => `background:${TONES[i].bg};color:${TONES[i].fg}`;
  const AV = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true" style="display:block"><circle cx="12" cy="8.5" r="4.2" fill="currentColor"></circle><path d="M3.5 22c0-4.9 3.8-8 8.5-8s8.5 3.1 8.5 8z" fill="currentColor"></path></svg>';
  const TASKS = ['DIS-87', 'SOP-311', 'ADM-142', 'OPS-58', 'CON-23'];

  /* ---------- Navegación ---------- */
  const nav = $('#nav');
  const burger = $('#burger');
  let lastY = window.scrollY;
  const setMenu = open => {
    nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
  $$('#menu-movil a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Hero: tablero vivo ---------- */
  let tick = 0;
  let live = [0, 0, 0, 0, 0];
  function renderHero() {
    const rows = PEOPLE.map((p, i) => {
      const w = p.w.slice(); w[3] += live[i];
      return { p, w, t: sum(w), hot: tick > 0 && i === tick % 5 };
    });
    const total = sum(rows.map(r => r.t));
    const fact = Math.round(total * 0.64 * 2) / 2;
    $('#kpis').innerHTML = [
      ['Total de horas', fmt(total)], ['Facturables', fmt(fact)],
      ['Internas', fmt(total - fact)], ['Registros', String(212 + (tick % 30))]
    ].map(([l, v]) => `<div class="kpi"><div class="kpi-l">${l}</div><div class="kpi-v num">${v}</div></div>`).join('');
    $('#hero-rows').innerHTML = rows.map(r => `
      <div class="b-row${r.hot ? ' is-hot' : ''}">
        <div><span class="person"><span class="av" style="${avStyle(PEOPLE.indexOf(r.p))}">${AV}</span><span class="person-t"><span class="person-n">${esc(r.p.n)}</span><span class="person-a">${esc(r.p.a)}</span></span></span></div>
        <div class="b-total num">${fmt(r.t)}</div>
        ${r.w.map(v => `<div class="b-cell num">${fmt(v)}</div>`).join('')}
      </div>`).join('');
    const fi = tick % 5;
    $('#feed-who').textContent = PEOPLE[fi].n;
    $('#feed-task').textContent = TASKS[fi];
  }
  renderHero();
  const feed = $('#feed');
  feed.classList.add('is-on');
  setInterval(() => {
    if (document.hidden) return;
    tick++;
    live = tick % 30 === 0 ? [0, 0, 0, 0, 0] : live.map((v, i) => (i === tick % 5 ? v + 0.5 : v));
    feed.classList.remove('is-on');
    renderHero();
    requestAnimationFrame(() => requestAnimationFrame(() => feed.classList.add('is-on')));
  }, 2800);

  /* ---------- Cómo funciona: narrativa por scroll ---------- */
  const steps = $$('[data-step]');
  const panes = $$('[data-pane]');
  let step = 0;
  function updateStep() {
    const line = window.innerHeight * (window.innerWidth >= 960 ? 0.55 : 0.75);
    let s = 0;
    steps.forEach((el, i) => { if (el.getBoundingClientRect().top < line) s = i; });
    if (s === step) return;
    step = s;
    steps.forEach((el, i) => el.classList.toggle('is-active', i === s));
    panes.forEach((el, i) => {
      el.classList.toggle('is-active', i === s);
      el.classList.toggle('is-past', i < s);
      el.setAttribute('aria-hidden', String(i !== s));
    });
  }

  /* ---------- Scroll: nav + pasos ---------- */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle('is-compact', y > 30);
      nav.classList.toggle('is-hidden', !nav.classList.contains('menu-open') && y > lastY && y > 360);
      lastY = y;
      updateStep();
      ticking = false;
    });
  }, { passive: true });

  /* ---------- Segmentados reutilizables ---------- */
  function segmented(el, onChange) {
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      $$('button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      onChange(b.dataset.v);
    });
  }

  /* ---------- Qué incluye: tablero grande ---------- */
  const BIG = { dia: ['Lun 23', 'Mar 24', 'Mié 25', 'Jue 26', 'Vie 27'], semana: ['2–8 nov', '9–15 nov', '16–22 nov', '23–29 nov'], mes: ['Sep', 'Oct', 'Nov'] };
  const PROJECTS = ['Panadería La Espiga', 'Constructora Arroyo Seco', 'Interno: administración', 'Interno: capacitación'];
  const bigData = (view, i) => view === 'dia' ? [8, 7.5, 8.5, 6, 8].map((v, j) => v - ((i + j) % 3) * 0.5)
    : view === 'semana' ? [38 - i * 2, 40 - i, 36.5 + i, 22 - i * 1.5]
    : [150 + i * 6, 158 - i * 4, 136.5 + i * 3];
  let view = 'semana', group = 'persona';
  function renderBig() {
    const cols = BIG[view];
    const grid = `grid-template-columns:minmax(170px,2fr) repeat(${cols.length},minmax(64px,1fr)) minmax(76px,1fr)`;
    const names = group === 'persona' ? PEOPLE.slice(0, 4).map(p => p.n) : PROJECTS;
    $('#big-board').innerHTML =
      `<div class="mb-row mb-head" style="${grid}"><div>${group === 'persona' ? 'Persona' : 'Proyecto'}</div>${cols.map(c => `<div>${c}</div>`).join('')}<div>Total</div></div>` +
      names.map((n, i) => { const d = bigData(view, i); return `<div class="mb-row" style="${grid}"><div>${esc(n)}</div>${d.map(v => `<div class="c num">${fmt(v)}</div>`).join('')}<div class="t num">${fmt(sum(d))}</div></div>`; }).join('');
  }
  segmented($('#seg-view'), v => { view = v; renderBig(); });
  segmented($('#seg-group'), v => { group = v; renderBig(); });
  renderBig();

  /* ---------- Facturable / interno ---------- */
  const BILL = [
    { t: 'Ajustes al catálogo · La Espiga', h: 3.5, b: true },
    { t: 'Junta de avance · Arroyo Seco', h: 1.5, b: true },
    { t: 'Capacitación de nuevo ingreso', h: 2, b: false },
    { t: 'Soporte a pedidos · La Espiga', h: 2.5, b: true },
    { t: 'Revisión de incidencias', h: 1, b: false }
  ];
  function renderBill(mode) {
    const sel = BILL.filter(e => mode === 'todo' || (mode === 'fac' ? e.b : !e.b));
    $('#bill-list').innerHTML = BILL.map(e => `<li class="${sel.includes(e) ? '' : 'is-off'}"><span>${e.t}</span><span class="num">${fmt(e.h)}</span></li>`).join('');
    $('#bill-total').textContent = fmt(sum(sel.map(e => e.h)));
    $('#bill-label').textContent = mode === 'todo' ? 'Total de la semana' : mode === 'fac' ? 'Para la factura' : 'Tiempo interno';
  }
  segmented($('#seg-bill'), renderBill);
  renderBill('todo');

  /* ---------- Etiquetas ---------- */
  const TAGS = ['Cliente: La Espiga', 'Categoría: Soporte', 'Origen: Mesa de ayuda', 'Aprobación: Aprobado'];
  const TAGGED = [
    { h: 3.5, t: [0, 1, 3] }, { h: 2.5, t: [0, 1, 2] }, { h: 1.5, t: [0, 3] }, { h: 4, t: [1, 2, 3] },
    { h: 2, t: [1, 2] }, { h: 6, t: [3] }, { h: 1, t: [0, 1, 2, 3] }, { h: 3, t: [2] }, { h: 2.5, t: [0] }
  ];
  let tags = [];
  const tagsEl = $('#tags');
  tagsEl.innerHTML = TAGS.map((t, i) => `<button type="button" class="tag" data-i="${i}" aria-pressed="false">${t}</button>`).join('');
  function renderTags() {
    const sel = TAGGED.filter(e => tags.every(t => e.t.includes(t)));
    $('#tag-count').textContent = `${sel.length} ${sel.length === 1 ? 'registro' : 'registros'}${tags.length ? ' con esas etiquetas' : ' en total'}`;
    $('#tag-total').textContent = fmt(sum(sel.map(e => e.h)));
  }
  tagsEl.addEventListener('click', e => {
    const b = e.target.closest('.tag'); if (!b) return;
    const i = Number(b.dataset.i);
    tags = tags.includes(i) ? tags.filter(x => x !== i) : [...tags, i];
    b.setAttribute('aria-pressed', String(tags.includes(i)));
    renderTags();
  });
  renderTags();

  /* ---------- Una sola versión ---------- */
  let sync = 7.5;
  $('#add-sync').addEventListener('click', () => {
    sync = sync >= 12 ? 7.5 : sync + 0.5;
    $$('[data-sync]').forEach(el => { el.textContent = fmt(sync); });
  });

  /* ---------- CSV ---------- */
  const csvBtn = $('#csv-btn');
  csvBtn.addEventListener('click', () => {
    csvBtn.disabled = true;
    $('span', csvBtn).textContent = 'Preparando…';
    setTimeout(() => {
      csvBtn.disabled = false;
      $('span', csvBtn).textContent = 'Bajar noviembre.csv';
      $('#csv-note').textContent = 'Listo: 212 filas, con persona, tarea, fecha y etiquetas.';
    }, 800);
  });

  /* ---------- Datos extra ---------- */
  const FIELDS = ['Clave de cuenta', 'Categoría', 'Centro de costos', 'Sucursal', 'Orden de compra'];
  let fields = 2;
  function renderFields() {
    $('#field-chips').innerHTML = FIELDS.slice(0, fields).map(f => `<span>${f}</span>`).join('');
    $('#field-btn').textContent = fields < FIELDS.length ? `Agregar “${FIELDS[fields]}”` : 'Volver a empezar';
  }
  $('#field-btn').addEventListener('click', () => { fields = fields < FIELDS.length ? fields + 1 : 2; renderFields(); });
  renderFields();

  /* ---------- Permisos ---------- */
  const ROLES = {
    dir: { label: 'Dirección', desc: 'Ve a todo el equipo y decide qué puede ver cada quien.', caps: [true, true, true] },
    nom: { label: 'Nóminas', desc: 'Ve las horas de todos para cerrar la quincena. Configura etiquetas, pero no toca permisos.', caps: [true, true, false] },
    col: { label: 'Colaborador', desc: 'Ve solo sus propias horas. Lo de los demás simplemente no le aparece.', caps: [false, false, false] }
  };
  const CAPS = ['Ver las horas de todo el equipo', 'Configurar etiquetas y datos extra', 'Administrar quién ve qué'];
  const allHours = fmt(sum(PEOPLE.map(p => sum(p.w))));
  const tabs = $$('.role');
  function renderRole(k) {
    const r = ROLES[k];
    tabs.forEach(t => {
      const on = t.dataset.role === k;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $('#perm-panel').setAttribute('aria-labelledby', 'tab-' + k);
    $('#role-name').textContent = r.label;
    $('#role-desc').textContent = r.desc;
    $('#perm-rows').innerHTML = PEOPLE.map((p, i) => {
      const me = i === 2, show = k !== 'col' || me;
      const name = !show ? 'No visible para ti' : (me && k === 'col' ? p.n + ' (tú)' : p.n);
      return `<div class="p-row${show ? '' : ' is-hidden'}"><span class="person"><span class="av" style="${show ? avStyle(i) : ''}">${AV}</span><span class="person-n">${esc(name)}</span></span><span class="h num">${show ? fmt(sum(p.w)) : '—'}</span></div>`;
    }).join('');
    $('#role-foot').textContent = k === 'col' ? 'Las horas de las otras 4 personas no aparecen en su pantalla.' : `5 personas · ${allHours} en noviembre`;
    $('#caps').innerHTML = CAPS.map((c, i) => `<li class="${r.caps[i] ? 'yes' : ''}"><span>${c}</span><b>${r.caps[i] ? 'Sí' : 'No'}</b></li>`).join('');
  }
  tabs.forEach((t, idx) => {
    t.addEventListener('click', () => renderRole(t.dataset.role));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); renderRole(next.dataset.role);
    });
  });
  renderRole('dir');

  /* ---------- Calculadora ---------- */
  const range = $('#personas');
  function renderPrice() {
    const n = Number(range.value);
    const price = n <= 10 ? 0 : n * 79;
    $('#personas-out').textContent = n;
    range.setAttribute('aria-valuetext', `${n} personas`);
    $('#price-v').textContent = price === 0 ? '$0' : '$' + price.toLocaleString('es-MX');
    $('#price-n').textContent = n <= 10 ? 'Entras en el plan Gratis.'
      : n > 100 ? `Plan Equipo. Con ${n} personas conviene platicar el Empresarial.`
      : `Plan Equipo, ${n} × $79 MXN.`;
  }
  range.addEventListener('input', renderPrice);
  renderPrice();

  /* ---------- Preguntas ---------- */
  $('#faq').addEventListener('click', e => {
    const b = e.target.closest('.faq-btn'); if (!b) return;
    const item = b.closest('.faq-item');
    const open = !item.classList.contains('is-open');
    $$('.faq-item', $('#faq')).forEach(it => { it.classList.remove('is-open'); $('.faq-btn', it).setAttribute('aria-expanded', 'false'); });
    if (open) { item.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
  });

  /* ---------- Formulario ---------- */
  const form = $('#form');
  const nameIn = $('#f-nombre'), mailIn = $('#f-correo');
  const setErr = (input, errEl, msg) => {
    errEl.textContent = msg;
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };
  nameIn.addEventListener('input', () => setErr(nameIn, $('#e-nombre'), ''));
  mailIn.addEventListener('input', () => setErr(mailIn, $('#e-correo'), ''));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameIn.value.trim(), mail = mailIn.value.trim();
    let nErr = '', mErr = '';
    if (!name) nErr = '¿Cómo te llamamos? Con tu nombre basta.';
    if (!mail) mErr = 'Nos falta tu correo para mandarte el acceso.';
    else if (!mail.includes('@')) mErr = 'Parece que falta una @ en tu correo.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) mErr = 'Revisa lo que va después de la @. Debería verse como empresa.mx';
    setErr(nameIn, $('#e-nombre'), nErr);
    setErr(mailIn, $('#e-correo'), mErr);
    if (nErr) { nameIn.focus(); return; }
    if (mErr) { mailIn.focus(); return; }
    const btn = $('#f-submit');
    btn.disabled = true; btn.textContent = 'Enviando…';
    // Aquí va la llamada real a tu servicio de registro.
    setTimeout(() => {
      $('#s-name').textContent = name.split(' ')[0];
      $('#s-mail').textContent = mail;
      form.hidden = true;
      $('#success').hidden = false;
    }, 900);
  });

  /* ---------- Movimiento de entrada ---------- */
  if (reduceMotion || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('js');
    return;
  }
  $$('.w > span').forEach((el, i) => el.style.setProperty('--d', `${80 + i * 55}ms`));
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('hero-in')));

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const idx = Math.min(Array.from(el.parentElement.children).indexOf(el), 4);
      const inHero = el.closest('.hero');
      el.style.setProperty('--d', `${(inHero ? 300 : 0) + idx * 70}ms`);
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach(el => io.observe(el));
})();
