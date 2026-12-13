const $ = s => document.querySelector(s);
const form = $('#form');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form);
  const msg = `Bonjour Équipe Meurphy, je suis ${f.get('nom')}.\nMon besoin : ${f.get('besoin')}.\n${f.get('idee')}`;
  const url = 'https://wa.me/242065186967?text=' + encodeURIComponent(msg);
  const etat = $('#etat');
  etat.innerHTML = 'Si WhatsApp ne s\'est pas ouvert, <a target="_blank" rel="noopener">touchez ici</a>.';
  etat.querySelector('a').href = url;
  window.open(url, '_blank', 'noopener');
});
