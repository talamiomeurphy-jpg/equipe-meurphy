const $ = s => document.querySelector(s);
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

// En-tête et menu
const top_ = $('.top'), nav = $('#nav'), burger = $('.burger');
const fond = () => top_.classList.toggle('pleine', scrollY > 30);
addEventListener('scroll', fond, {passive:true}); fond();
const menu = ouvert => { nav.classList.toggle('ouvert', ouvert); burger.setAttribute('aria-expanded', ouvert); if (ouvert) top_.classList.add('pleine'); else fond(); };
burger.onclick = () => menu(!nav.classList.contains('ouvert'));
nav.addEventListener('click', e => e.target.closest('a') && menu(false));

// Le grand M : des milliers de points qui ondulent comme le fleuve
const c = $('#flux'), x = c.getContext('2d');
const couleurs = ['#5a46ff','#8d7dff','#ffb21e','#f4f2ff'];
let W, H, pts = [], souris = {x:-999,y:-999}, visible = true, anim;

function construire() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = c.clientWidth; H = c.clientHeight;
  c.width = W*d; c.height = H*d; x.setTransform(d,0,0,d,0,0);
  const mobile = W < 860;
  const t = mobile ? Math.min(W*.8, H*.36) : Math.min(W*.4, H*.58);
  const cx = mobile ? W/2 : W*.75, cy = mobile ? H*.27 : H*.4;
  const o = document.createElement('canvas'); o.width = o.height = Math.ceil(t);
  const g = o.getContext('2d');
  g.lineWidth = t*.15; g.lineJoin = g.lineCap = 'round'; g.beginPath();
  [[.12,.88],[.12,.14],[.5,.58],[.88,.14],[.88,.88]].forEach(([a,b],i) => g[i?'lineTo':'moveTo'](a*t,b*t));
  g.stroke();
  const data = g.getImageData(0,0,o.width,o.height).data, pas = mobile ? 6 : 7;
  pts = [];
  for (let j=0;j<o.height;j+=pas) for (let i=0;i<o.width;i+=pas) {
    if (data[(j*o.width+i)*4+3] > 128) {
      const px = cx - t/2 + i, py = cy - t/2 + j;
      pts.push({bx:px, by:py, x:calme?px:Math.random()*W, y:calme?py:Math.random()*H, vx:0, vy:0, c:couleurs[Math.random()*couleurs.length|0], r:1+Math.random()*1.8});
    }
  }
}
function dessiner(temps = 0) {
  x.clearRect(0,0,W,H);
  for (const p of pts) {
    if (!calme) {
      const vague = Math.sin(temps/700 + p.bx/60) * 5;
      p.vx += (p.bx - p.x) * .012; p.vy += (p.by + vague - p.y) * .012;
      const dx = p.x - souris.x, dy = p.y - souris.y, d = Math.hypot(dx,dy);
      if (d < 100 && d > 0) { const f = (100-d)/100*3.5; p.vx += dx/d*f; p.vy += dy/d*f; }
      p.vx *= .88; p.vy *= .88; p.x += p.vx; p.y += p.vy;
    }
    x.fillStyle = p.c; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill();
  }
  if (!calme && visible) anim = requestAnimationFrame(dessiner);
}
const lancer = () => { cancelAnimationFrame(anim); construire(); dessiner(); };
const bouge = e => { const r = c.getBoundingClientRect(); souris = {x:e.clientX-r.left, y:e.clientY-r.top}; };
c.addEventListener('pointermove', bouge); c.addEventListener('pointerdown', bouge);
['pointerleave','pointerup','pointercancel'].forEach(n => c.addEventListener(n, () => souris = {x:-999,y:-999}));
let largeur = innerWidth, attente;
addEventListener('resize', () => { if (innerWidth === largeur) return; largeur = innerWidth; clearTimeout(attente); attente = setTimeout(lancer, 200); });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(anim); if (visible) dessiner(performance.now()); }).observe(c);
lancer();

// Démo Brazza-Market
const zone = $('#quartiers'), res = $('#resultat');
['Makélékélé','Bacongo','Poto-Poto','Moungali','Ouénzé','Talangaï','Mfilou','Madibou','Djiri'].forEach(nom => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = nom; b.setAttribute('aria-pressed','false');
  b.onclick = () => {
    zone.querySelectorAll('button').forEach(a => a.setAttribute('aria-pressed', a === b));
    res.textContent = `Les boutiques de ${nom}, à un message WhatsApp.`;
  };
  zone.append(b);
});
zone.children[3].click();

// Démo Lamio Melody
$('#nom').addEventListener('input', e => $('#cible').textContent = e.target.value.trim() || 'Merveille');
for (let i=0;i<28;i++) { const s = document.createElement('span'); s.style.animationDelay = -Math.random()+'s'; s.style.animationDuration = .5+Math.random()*.8+'s'; $('#egal').append(s); }

// Contact vers WhatsApp
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Bonjour Équipe Meurphy, je suis ${f.get('nom')}.\nMon besoin : ${f.get('besoin')}.\n${f.get('idee')}`;
  const url = 'https://wa.me/242065186967?text=' + encodeURIComponent(msg);
  const etat = $('#etat');
  etat.innerHTML = 'Si WhatsApp ne s\'est pas ouvert, <a target="_blank" rel="noopener">touchez ici</a>.';
  etat.querySelector('a').href = url;
  window.open(url, '_blank', 'noopener');
});
$('#an').textContent = new Date().getFullYear();
