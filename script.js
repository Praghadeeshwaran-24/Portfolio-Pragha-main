(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Icons (the page still works if the CDN is unreachable)
  if (window.lucide) window.lucide.createIcons();
  $('#year').textContent = new Date().getFullYear();

  // Theme
  const themeBtn = $('#themeToggle');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    themeBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#121110' : '#f6f5f3';
    document.dispatchEvent(new Event('themechange'));
  };
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
  });

  // Mobile menu
  const header = $('#header');
  const menuBtn = $('#menuToggle');
  const setMenu = (open) => {
    header.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  $$('#nav a, .logo').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) setMenu(false); });
  matchMedia('(min-width: 921px)').addEventListener('change', () => setMenu(false));

  // Header state, active link, back to top
  const links = $$('#nav a');
  const sections = $$('main section');
  const toTop = $('#toTop');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 20);
    toTop.classList.toggle('show', scrollY > 600);
    let current = '';
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= innerHeight * 0.4) current = s.id; });
    if (innerHeight + scrollY >= root.scrollHeight - 4) current = 'contact';
    // leadership and certifications sit under the Education link
    if (current === 'leadership' || current === 'certifications') current = 'education';
    links.forEach((a) => {
      const on = a.hash === `#${current}`;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // Scroll reveal
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    }), { threshold: 0.08 });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // Cursor light on project cards
  $$('.project').forEach((card) => card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - r.left}px`);
    card.style.setProperty('--y', `${e.clientY - r.top}px`);
  }));

  // Copy email
  const copyBtn = $('#copyEmail');
  copyBtn.addEventListener('click', async () => {
    const email = 'praghadeesh2006@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = 'Email address copied';
    } catch (e) {
      copyBtn.textContent = email;
    }
    setTimeout(() => { copyBtn.textContent = 'Copy email address'; }, 2500);
  });

  // Hero background: a small network with packets moving along its links
  const canvas = $('#network');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0, nodes = [], links2 = [], color = '', frame = 0, visible = true;

  const readColor = () => { color = getComputedStyle(root).getPropertyValue('--bronze').trim(); };
  const build = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = w < 700 ? 130 : 170;
    nodes = [];
    for (let y = gap / 2; y < h; y += gap)
      for (let x = gap / 2; x < w; x += gap)
        nodes.push({ x: x + (Math.random() - 0.5) * gap * 0.7, y: y + (Math.random() - 0.5) * gap * 0.7 });
    links2 = [];
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y) < gap * 1.2 && Math.random() < 0.6) links2.push([a, b, Math.random()]);
    }));
  };
  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.11;
    links2.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    ctx.globalAlpha = 0.3;
    nodes.forEach((n) => { ctx.beginPath(); ctx.arc(n.x, n.y, 2, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 0.75;
    links2.forEach(([a, b, offset], i) => {
      if (i % 7) return;
      const t = (time / 5000 + offset) % 1;
      ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.8, 0, 7); ctx.fill();
    });
  };
  const loop = (time) => { draw(time); frame = requestAnimationFrame(loop); };
  const run = () => {
    cancelAnimationFrame(frame);
    if (reduceMotion) draw(0);
    else if (visible && !document.hidden) frame = requestAnimationFrame(loop);
  };
  readColor(); build(); run();
  let lastW = w;
  addEventListener('resize', () => {
    if (canvas.clientWidth === lastW && canvas.clientHeight === h) return;
    build(); lastW = w; run();
  });
  document.addEventListener('themechange', () => { readColor(); run(); });
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; run(); }).observe(canvas);
})();
