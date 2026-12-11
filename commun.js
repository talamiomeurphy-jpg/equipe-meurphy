// En-tête, menus, pied de page et recherche : modifiez-les ici, toutes les pages suivent.
const MENUS = {
  'Projets': [['Tous les projets','projets.html'],['Brazza-Market','brazza-market.html'],['Lamio Melody','lamio-melody.html'],['Télécharger l\'application','telecharger.html'],['TakiDoc','takidoc.html']],
  'Services': [['Tous les services','services.html'],['Sites web','service-sites.html'],['Applications web','service-applications.html'],['Identité et design','service-design.html'],['Chansons sur mesure','service-chansons.html']],
  'Studio': [['Qui sommes-nous','studio.html'],['Actualités','actualites.html'],['Nous rejoindre','carrieres.html']],
  'Aide': [["Centre d'aide",'aide.html'],['Brazza-Market','aide-brazza-market.html'],['Lamio Melody','aide-lamio-melody.html'],['Commander un projet','aide-commander.html']]
};
const liens = l => l.map(([t,h]) => `<a href="${h}">${t}</a>`).join('');
document.getElementById('entete').innerHTML = `<a class="skip" href="${location.pathname}#contenu">Aller au contenu</a>
<header class="top"><a class="brand" href="index.html"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="404 232 446 446"><polygon points="416,282 478,324 478,553 595,628 487,628 416,585" fill="#f4faf8"/><polygon points="500,341 619,438 839,282 839,576 754,628 754,423 619,519 500,438" fill="#14d9a0"/></svg><span>Équipe Meurphy</span></a>
<div class="outils"><button type="button" data-recherche>Rechercher</button><button class="burger" type="button" aria-expanded="false" aria-controls="nav">Menu</button></div>
<nav id="nav">${Object.entries(MENUS).map(([n,l]) => `<div class="menu"><button type="button" aria-expanded="false">${n}</button><div>${liens(l)}</div></div>`).join('')}<a class="pill" href="contact.html">Nous écrire</a></nav></header>`;
document.getElementById('pied').innerHTML = `<footer>${Object.entries(MENUS).map(([n,l]) => `<div><h3>${n}</h3>${liens(l)}</div>`).join('')}
<p><span>© ${new Date().getFullYear()} Équipe Meurphy, Brazzaville</span><a href="mentions-legales.html">Mentions légales</a><a href="confidentialite.html">Confidentialité</a><a href="contact.html">Contact</a></p></footer>
<dialog id="dlg" aria-label="Recherche"><div><input id="q" type="search" placeholder="Que cherchez-vous ?" aria-label="Que cherchez-vous ?"><button type="button" id="fermer">Fermer</button></div><ul id="liste"></ul></dialog>`;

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
const ouvrir = () => { menu(false); dlg.showModal(); q.value=''; chercher(); q.focus(); };
document.addEventListener('click', e => e.target.closest('[data-recherche]') && ouvrir());
document.getElementById('fermer').onclick = () => dlg.close();
liste.addEventListener('click', e => e.target.closest('a') && dlg.close());
q.addEventListener('input', chercher);
addEventListener('keydown', e => { if ((e.ctrlKey||e.metaKey) && e.key==='k') { e.preventDefault(); dlg.open || ouvrir(); } if (e.key==='Escape') fermerMenus(); });
const s = document.createElement('script'); s.src = 'recherche.js'; s.onload = () => dlg.open && chercher(); document.body.append(s);
const deplier = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName==='DETAILS') d.open = true; };
addEventListener('hashchange', deplier); deplier();
