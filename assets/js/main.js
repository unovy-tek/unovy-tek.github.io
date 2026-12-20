(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Année automatique */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Menu mobile */
  const toggle = $('.menu-toggle');
  const nav = $('.main-nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  /* Ombre de l'en-tête au défilement */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Lien de navigation actif */
  const links = $$('.main-nav a[href^="#"]:not(.nav-cta)');
  if ('IntersectionObserver' in window && links.length) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          const l = map.get(en.target.id);
          if (l) l.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Accordéon des services */
  $$('.acc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item');
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.acc-item').forEach(i => {
        i.classList.remove('is-open');
        $('.acc-btn', i).setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* Onglets Innovation */
  const tabs = $$('[role="tab"]');
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); n.focus(); select(n); }
    });
  });

  /* Formulaire : prépare un message WhatsApp structuré (site statique, sans serveur) */
  const form = $('#form-contact');
  if (form) {
    const note = $('#form-note');
    const build = () => {
      const nom = form.nom.value.trim();
      const msg = form.msg.value.trim();
      [form.nom, form.msg].forEach(f => f.classList.remove('invalid'));
      if (!nom || !msg) {
        if (!nom) form.nom.classList.add('invalid');
        if (!msg) form.msg.classList.add('invalid');
        note.textContent = 'Merci de renseigner votre nom et votre besoin.';
        note.classList.add('err');
        return null;
      }
      note.classList.remove('err');
      const org = form.org.value.trim();
      const texte = [
        'Bonjour UNOVYTEK,',
        '',
        'Nom : ' + nom,
        org ? 'Organisation : ' + org : null,
        'Domaine : ' + form.sujet.value,
        '',
        msg
      ].filter(l => l !== null).join('\n');
      return texte;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const texte = build();
      if (!texte) return;
      note.textContent = 'Ouverture de WhatsApp…';
      window.open('https://wa.me/221702023646?text=' + encodeURIComponent(texte), '_blank', 'noopener');
    });
    const mail = $('#btn-mail');
    if (mail) mail.addEventListener('click', () => {
      const texte = build();
      if (!texte) return;
      note.textContent = 'Ouverture de votre messagerie…';
      window.location.href = 'mailto:unovytek@gmail.com?subject=' + encodeURIComponent('Demande : ' + form.sujet.value) + '&body=' + encodeURIComponent(texte);
    });
  }

  /* Réseau animé du hero : nœuds, liaisons et impulsions de signal */
  const canvas = $('#reseau');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let w = 0, h = 0, dpr = 1, nodes = [], pulses = [], raf = 0, visible = true;
    const LINK = 150;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(24, Math.min(110, Math.round(w * h / 9500)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() < .12 ? 3 : 1.8
      }));
      pulses = [];
      if (reduceMotion) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            edges.push([a, b]);
            ctx.strokeStyle = 'rgba(160,185,225,' + (0.22 * (1 - d / LINK)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        ctx.fillStyle = n.r > 2 ? 'rgba(255,255,255,.85)' : 'rgba(190,208,238,.55)';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.2832); ctx.fill();
      });
      pulses.forEach(p => {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 12);
        g.addColorStop(0, 'rgba(255,138,61,.95)'); g.addColorStop(1, 'rgba(255,138,61,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.2832); ctx.fill();
      });
      return edges;
    };

    const step = () => {
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      });
      const edges = draw();
      if (edges.length && pulses.length < 6 && Math.random() < .035) {
        const [a, b] = edges[(Math.random() * edges.length) | 0];
        pulses.push({ a, b, t: 0 });
      }
      pulses.forEach(p => { p.t += .02; });
      pulses = pulses.filter(p => p.t < 1);
      raf = requestAnimationFrame(step);
    };

    const start = () => { if (!raf && !reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(step); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    resize();
    if ('ResizeObserver' in window) new ResizeObserver(() => { stop(); resize(); start(); }).observe(hero);
    else window.addEventListener('resize', () => { stop(); resize(); start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }
})();
