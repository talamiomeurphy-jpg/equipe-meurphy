// Accueil : le M de points, sa transformation en produits, le ruban et l'heure de Brazzaville.
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const mobile = () => innerWidth < 860;
  const lerp = (a, b, t) => a + (b - a) * t, borne = v => v < 0 ? 0 : v > 1 ? 1 : v, lisse = t => { t = borne(t); return t * t * (3 - 2 * t); };

  const BLANC = '#f4faf8', MENTHE = '#14d9a0';
  const COUL = ['#f1fbf7', '#1ff0b0', '#12a47a'];
  const poly = (g, pts) => { g.beginPath(); pts.split(' ').forEach((q, i) => { const [a, b] = q.split(',').map(Number); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.fill(); };
  const ell = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 6.2832); g.fill(); };
  const dessins = {
    m(g) { const k = 360 * .86 / 446, p = 360 * .07; g.setTransform(k, 0, 0, k, p - 404 * k, p - 232 * k);
      g.fillStyle = BLANC; poly(g, '416,282 478,324 478,553 595,628 487,628 416,585');
      g.fillStyle = MENTHE; poly(g, '500,341 619,438 839,282 839,576 754,628 754,423 619,519 500,438'); },
    sac(g) { g.lineJoin = g.lineCap = 'round';
      g.strokeStyle = MENTHE; g.lineWidth = 24; g.beginPath(); g.arc(180, 112, 46, Math.PI, 0); g.stroke();
      g.strokeStyle = MENTHE; g.lineWidth = 20; g.beginPath(); g.moveTo(92, 142); g.lineTo(268, 142); g.lineTo(292, 322); g.lineTo(68, 322); g.closePath(); g.stroke();
      g.fillStyle = BLANC; g.font = '800 190px Unbounded, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', 180, 238); },
    note(g) { g.fillStyle = MENTHE; g.fillRect(150, 92, 18, 172); g.fillRect(282, 62, 18, 172);
      g.beginPath(); g.moveTo(150, 92); g.lineTo(300, 62); g.lineTo(300, 112); g.lineTo(150, 142); g.closePath(); g.fill();
      g.fillStyle = BLANC; ell(g, 118, 266, 44, 32, -.45); ell(g, 250, 236, 44, 32, -.45); },
    inconnu(g) { g.fillStyle = MENTHE; g.font = '800 340px Unbounded, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 180, 190); }
  };
  const alea = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function echantillonner(dessin) {
    const S = 360, o = document.createElement('canvas'); o.width = o.height = S;
    const g = o.getContext('2d', {willReadFrequently: true}); dessin(g);
    const d = g.getImageData(0, 0, S, S).data, pts = [];
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) {
      const k = (y * S + x) * 4;
      if (d[k + 3] > 150) pts.push([x / S, y / S, d[k] > 200 ? 0 : d[k + 1] > 170 ? 1 : 2]);
    }
    return pts;
  }
  function pour(pts, n, rnd) {
    const a = pts.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    const X = new Float32Array(n), Y = new Float32Array(n), C = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const p = a[i % a.length], d = i >= a.length ? 1 : 0; X[i] = p[0] + d * (rnd() - .5) * .008; Y[i] = p[1] + d * (rnd() - .5) * .008; C[i] = p[2]; }
    return {X, Y, C};
  }

  // Moteur : n particules qui passent d'une forme à l'autre selon E.s (0, 1, 2…)
  function moteur(canvas, noms, {n, assemble, place}) {
    const x = canvas.getContext('2d'), rnd = alea(42);
    const T = noms.map(nm => pour(echantillonner(dessins[nm]), n, rnd));
    const F = () => new Float32Array(n);
    const dl = F(), ph = F(), rr = F(), sx = F(), sy = F(), ox = F(), oy = F(), vx = F(), vy = F(), px = F(), py = F(), cl = new Uint8Array(n);
    for (let i = 0; i < n; i++) { dl[i] = rnd(); ph[i] = rnd(); rr[i] = .7 + rnd() * .9; }
    const E = {s: 0, cur: 0, a: assemble ? 0 : 1, souris: {x: -999, y: -999}};
    let W = 0, H = 0, cx = 0, cy = 0, tl = 0, raf = 0;
    E.redim = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
      canvas.width = W * dpr; canvas.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = place(W, H); cx = p.cx; cy = p.cy; tl = p.t;
      for (let i = 0; i < n; i++) { sx[i] = (rnd() * W - (cx - tl / 2)) / tl; sy[i] = (rnd() * H - (cy - tl / 2)) / tl; }
      E.dessiner(performance.now());
    };
    E.dessiner = ts => {
      if (!W) return;
      x.clearRect(0, 0, W, H);
      E.cur += (E.s - E.cur) * (calme ? 1 : .12);
      const m = T.length - 1, i = m === 0 ? 0 : Math.min(Math.floor(E.cur), m - 1);
      const A = T[i], B = T[Math.min(i + 1, m)];
      const t = m === 0 ? 0 : borne((E.cur - i - .2) / .6);
      const ms = E.souris, R = 120, base = W < 860 ? 1.1 : 1.45;
      for (let k = 0; k < n; k++) {
        const e = lisse((t - dl[k] * .4) / .6);
        let u = lerp(A.X[k], B.X[k], e), v = lerp(A.Y[k], B.Y[k], e);
        if (e > 0 && e < 1) { const s = Math.sin(Math.PI * e) * .12 * (ph[k] - .5); u += s * Math.cos(ph[k] * 40); v += s * Math.sin(ph[k] * 40); }
        if (E.a < 1) { const ea = lisse((E.a - dl[k] * .55) / .45); u = lerp(sx[k], u, ea); v = lerp(sy[k], v, ea); }
        const X = cx + (u - .5) * tl, Y = cy + (v - .5) * tl;
        const dx = X + ox[k] - ms.x, dy = Y + oy[k] - ms.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > .01) { const d = Math.sqrt(d2), f = (R - d) / R * 2.2; vx[k] += dx / d * f; vy[k] += dy / d * f; }
        vx[k] += -ox[k] * .07; vy[k] += -oy[k] * .07; vx[k] *= .84; vy[k] *= .84; ox[k] += vx[k]; oy[k] += vy[k];
        px[k] = X + ox[k] + (calme ? 0 : Math.sin(ts * .0011 + ph[k] * 50) * 1.2);
        py[k] = Y + oy[k] + (calme ? 0 : Math.cos(ts * .0009 + ph[k] * 50) * 1.2);
        cl[k] = e > .5 ? B.C[k] : A.C[k];
      }
      for (let c = 0; c < 3; c++) {
        x.fillStyle = COUL[c]; x.beginPath();
        for (let k = 0; k < n; k++) if (cl[k] === c) { const r = rr[k] * base; x.moveTo(px[k] + r, py[k]); x.arc(px[k], py[k], r, 0, 6.2832); }
        x.fill();
      }
    };
    const boucle = ts => { E.dessiner(ts); raf = requestAnimationFrame(boucle); };
    E.marche = () => { if (!raf && !calme) raf = requestAnimationFrame(boucle); };
    E.arret = () => { cancelAnimationFrame(raf); raf = 0; };
    const pos = e => { const r = canvas.getBoundingClientRect(); E.souris = {x: e.clientX - r.left, y: e.clientY - r.top}; };
    canvas.addEventListener('pointermove', pos); canvas.addEventListener('pointerdown', pos);
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(nm => canvas.addEventListener(nm, () => E.souris = {x: -999, y: -999}));
    new IntersectionObserver(([en]) => en.isIntersecting ? E.marche() : E.arret()).observe(canvas);
    let l = innerWidth, t0; addEventListener('resize', () => { if (innerWidth === l && !t0) return; l = innerWidth; clearTimeout(t0); t0 = setTimeout(() => { t0 = 0; E.redim(); }, 150); });
    E.redim();
    return E;
  }

  function init() {
    // Heure de Brazzaville
    const h = $('#heure');
    if (h) { const f = new Intl.DateTimeFormat('fr', {timeZone: 'Africa/Brazzaville', hour: '2-digit', minute: '2-digit'}); const maj = () => h.textContent = f.format(new Date()); maj(); setInterval(maj, 20000); }

    // Le M d'ouverture
    const cv = $('#flux');
    if (cv) {
      const hero = moteur(cv, ['m'], {n: mobile() ? 1500 : 2800, assemble: !calme && !!G,
        place: (W, H) => W < 860 ? {cx: W / 2, cy: H * .3, t: Math.min(W * .8, H * .36)} : {cx: W * .81, cy: H * .38, t: Math.min(W * .31, H * .54)}});
      if (G && !calme) {
        G.to(hero, {a: 1, duration: 2.8, ease: 'power2.inOut', delay: .15});
        if (ST) {
          G.to(cv, {yPercent: 14, opacity: .12, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});
          G.to('.hero-text', {yPercent: -10, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});
        }
      } else hero.a = 1;
    }

    // Le ruban qui accélère quand on défile
    const piste = $('.piste');
    if (piste && G && ST && !calme) {
      let pos = 0; const sv = ST.create({start: 0, end: 'max'});
      G.ticker.add(() => { const m = piste.scrollWidth / 2; pos -= 1.1 + Math.min(Math.abs(sv.getVelocity()) * .004, 18); if (pos <= -m) pos += m; piste.style.transform = `translate3d(${pos}px,0,0)`; });
    }

    // Produits : le M devient le sac de Brazza-Market, la note de Lamio Melody, le point d'interrogation de TakiDoc
    const sec = $('.produits'), cf = $('#forme');
    if (sec && cf && G && ST && !calme) {
      sec.classList.add('epingle');
      const volets = $$('.volet', sec), boutons = $$('.rail button', sec);
      const eng = moteur(cf, ['m', 'sac', 'note', 'inconnu'], {n: mobile() ? 1300 : 2400, place: (W, H) => ({cx: W / 2, cy: H / 2, t: Math.min(W * .8, H * .8)})});
      const teintes = ['#04110e', '#0b2a17', '#2a0e22', '#0a1d2b'];
      const maj = s => {
        eng.s = s; sec.style.background = G.utils.interpolate(teintes, s / 3);
        volets.forEach((v, i) => {
          const o = borne(1 - (Math.abs(s - i) - .12) * 3.2);
          v.style.opacity = o; v.style.transform = `translateY(${(i - s) * 60}px)`;
          v.style.pointerEvents = o > .6 ? 'auto' : 'none'; v.setAttribute('aria-hidden', o < .5 ? 'true' : 'false'); v.inert = o < .5;
        });
        boutons.forEach(b => b.classList.toggle('on', Math.round(s) === +b.dataset.i));
      };
      const st = ST.create({trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.4), pin: true, anticipatePin: 1, scrub: true,
        onUpdate: self => maj(self.progress * 3), onRefresh: self => maj(self.progress * 3)});
      maj(0);
      boutons.forEach(b => b.addEventListener('click', () => {
        const y = st.start + (st.end - st.start) * (+b.dataset.i / 3 + .0001);
        window.__lenis ? window.__lenis.scrollTo(y, {duration: 1.6}) : scrollTo({top: y, behavior: 'smooth'});
      }));
    }
  }

  const police = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 100px Unbounded'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve();
  police.then(init);
})();
