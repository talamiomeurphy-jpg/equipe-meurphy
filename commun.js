// Mouvement, menus, recherche. L'en-tête et le pied de page sont écrits dans chaque page (utile pour Google).
const G = window.gsap, ST = window.ScrollTrigger;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fin = matchMedia('(pointer: fine)').matches;
const tous = (s, c = document) => [...c.querySelectorAll(s)];
let lenis = null;
if (G && ST) { G.registerPlugin(ST); ST.config({ignoreMobileResize: true}); }
if (G && ST && window.Lenis && fin && !calme) {
  lenis = new Lenis({lerp: .1});
  window.__lenis = lenis;
  lenis.on('scroll', ST.update);
  G.ticker.add(t => lenis.raf(t * 1000));
  G.ticker.lagSmoothing(0);
}

const top_ = document.querySelector('.top'), nav = document.getElementById('nav'), burger = document.querySelector('.burger');
const fond = () => top_.classList.toggle('pleine', scrollY > 30 || nav.classList.contains('ouvert') || !document.querySelector('.hero'));
addEventListener('scroll', fond, {passive:true}); fond();
const fermerMenus = sauf => document.querySelectorAll('.menu > button').forEach(b => b !== sauf && b.setAttribute('aria-expanded','false'));
document.querySelectorAll('.menu > button').forEach(b => b.onclick = () => { fermerMenus(b); b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); });
const menu = o => { nav.classList.toggle('ouvert', o); burger.setAttribute('aria-expanded', o); fond(); };
burger.onclick = () => menu(!nav.classList.contains('ouvert'));
document.addEventListener('click', e => { if (!e.target.closest('.menu')) fermerMenus(); if (e.target.closest('#nav a')) { fermerMenus(); menu(false); } });

const dlg = document.getElementById('dlg'), q = document.getElementById('q'), liste = document.getElementById('liste');
const net = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function chercher() {
  const mots = net(q.value).split(/\s+/).filter(Boolean);
  const r = (window.INDEX || []).filter(([t,,d]) => mots.every(m => net(t+' '+d).includes(m))).slice(0,8);
  liste.innerHTML = r.length ? r.map(([t,h]) => `<li><a href="${h}">${t}</a></li>`).join('') : '<li>Aucun résultat. Essayez un autre mot ou écrivez-nous.</li>';
}
const ouvrir = () => { menu(false); lenis && lenis.stop(); dlg.showModal(); q.value=''; chercher(); q.focus(); };
dlg.addEventListener('close', () => lenis && lenis.start());
document.addEventListener('click', e => e.target.closest('[data-recherche]') && ouvrir());
document.getElementById('fermer').onclick = () => dlg.close();
liste.addEventListener('click', e => e.target.closest('a') && dlg.close());
q.addEventListener('input', chercher);
addEventListener('keydown', e => { if ((e.ctrlKey||e.metaKey) && e.key==='k') { e.preventDefault(); dlg.open || ouvrir(); } if (e.key==='Escape') fermerMenus(); });
const s = document.createElement('script'); s.src = 'recherche.js'; s.onload = () => dlg.open && chercher(); document.body.append(s);
const deplier = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName==='DETAILS') d.open = true; };
addEventListener('hashchange', deplier); deplier();

// ---------- Mouvement ----------
function decouper(el) {
  const texte = el.textContent.trim();
  el.setAttribute('aria-label', texte);
  el.innerHTML = texte.split(/\s+/).map(w => `<span class="mot" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  return tous('.mot > span', el);
}
function mouvement() {
  const racine = document.documentElement;
  if (!G || !ST || calme) { racine.classList.add('pret'); return; }

  // Ouverture de page : en-tête, titre mot par mot, texte
  tous('.tete .fil, .tete > p').forEach(e => e.classList.add('rev'));
  const h1 = document.querySelector('.hero h1, .tete h1');
  const mots = h1 ? decouper(h1) : [];
  racine.classList.add('pret');
  const tl = G.timeline({defaults: {ease: 'power4.out'}});
  tl.from(top_, {yPercent: -100, duration: .9}, 0);
  if (mots.length) tl.from(mots, {yPercent: 118, duration: 1.15, stagger: .08}, .15);
  if (tous('.rev').length) tl.from('.rev', {y: 26, opacity: 0, duration: .9, stagger: .12}, .75);

  // En-tête qui se cache en descendant et revient en remontant
  let cache = false;
  const montrer = v => { if (v === cache) return; cache = v; G.to(top_, {yPercent: v ? -125 : 0, duration: .45, ease: 'power3.out', overwrite: 'auto'}); };
  ST.create({start: 0, end: 'max', onUpdate: self => {
    const ouvert = nav.classList.contains('ouvert') || document.querySelector('.menu > button[aria-expanded=true]');
    montrer(!ouvert && self.direction === 1 && self.scroll() > 260);
  }});

  // Les chiffres de la méthode se remplissent au défilement
  tous('.methode li').forEach(li => G.fromTo(li, {'--fill': '0%'}, {'--fill': '100%', ease: 'none', scrollTrigger: {trigger: li, start: 'top 88%', end: 'top 40%', scrub: true}}));

  // La phrase de l'équipe s'éclaire mot après mot
  tous('.equipe .lead').forEach(p => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="m">${w}</span>`).join(' ');
    G.fromTo(tous('.m', p), {opacity: .16}, {opacity: 1, stagger: .1, ease: 'none', scrollTrigger: {trigger: p, start: 'top 82%', end: 'bottom 50%', scrub: true}});
  });
  // Le portrait se dévoile
  tous('.portrait-cadre').forEach(c => {
    const img = c.querySelector('img');
    G.fromTo(c, {clipPath: 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: {trigger: c, start: 'top 80%'}});
    if (img) G.fromTo(img, {scale: 1.3}, {scale: 1, duration: 1.8, ease: 'power3.out', scrollTrigger: {trigger: c, start: 'top 80%'}});
  });

  if (fin) {
    // Anneau qui suit la souris
    const c = document.createElement('div'); c.className = 'curseur'; document.body.append(c);
    const qx = G.quickTo(c, 'x', {duration: .35, ease: 'power3'}), qy = G.quickTo(c, 'y', {duration: .35, ease: 'power3'});
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      c.classList.add('actif'); qx(e.clientX); qy(e.clientY);
      const t = e.target;
      c.classList.toggle('lien', !!t.closest('a, button, summary, input, select, textarea'));
      c.classList.toggle('clair', !!t.closest('.contact, .equipe, .ruban-cadre'));
    });
    document.documentElement.addEventListener('mouseleave', () => c.classList.remove('actif'));
    // Boutons légèrement attirés par le curseur
    tous('.btn, .top .pill').forEach(b => {
      const bx = G.quickTo(b, 'x', {duration: .4, ease: 'power3'}), by = G.quickTo(b, 'y', {duration: .4, ease: 'power3'});
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * .28); by((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }
}
mouvement();

// Liens d'ancre avec défilement fluide
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !lenis) return;
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const t = document.querySelector(id); if (!t) return;
  e.preventDefault(); lenis.scrollTo(t, {offset: -10, duration: 1.4}); history.pushState(null, '', id);
});
addEventListener('load', () => ST && ST.refresh());
