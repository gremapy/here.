import { place } from '../data/places.js';
import { picto } from './BrandMarks.js';

const CLE = 'here-souvenirs';
const lire = () => {
  try { return JSON.parse(localStorage.getItem(CLE)) || { photos: [], ecoute: false }; }
  catch { return { photos: [], ecoute: false }; }
};
const ecrire = (d) => {
  try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { alert('Mémoire du navigateur pleine.'); }
};

let lecteur;
export function taire() {
  lecteur?.pause();
  speechSynthesis.cancel();
}

// Lit une anecdote et la débloque dans « Mes souvenirs »
export function ecouter(n) {
  const a = place.anecdotes[n];
  taire();
  if (a.audio) (lecteur = new Audio(a.audio)).play();
  else speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(a.texte), { lang: 'fr-FR' }));
  const d = lire();
  d.ecoutes = [...new Set([...(d.ecoutes || []), n])];
  ecrire(d);
}

const charger = (src) => new Promise((ok) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.src = src;
});

// Photo simulée : on garde une copie réduite de la scène
async function photographier() {
  const img = await charger(document.querySelector('.scene canvas').toDataURL('image/jpeg'));
  const c = Object.assign(document.createElement('canvas'), { width: 720, height: (img.height * 720) / img.width });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const d = lire();
  d.photos.push({ date: new Date().toLocaleDateString('fr-FR'), src: c.toDataURL('image/jpeg', 0.8) });
  ecrire(d);
}

// Image longue : toutes les photos empilées
async function exporter() {
  const { photos } = lire();
  if (!photos.length) return alert('Prends d’abord une photo.');
  const images = await Promise.all(photos.map((p) => charger(p.src)));
  const c = document.createElement('canvas');
  c.width = 720;
  const hauteurs = images.map((i) => (i.height * 720) / i.width);
  c.height = hauteurs.reduce((a, b) => a + b, 80);
  const g = c.getContext('2d');
  g.fillStyle = '#ffed80';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#5e1e14';
  g.font = 'bold 36px sans-serif';
  g.fillText('Mes souvenirs, mine Kraemer', 24, 52);
  images.reduce((y, img, n) => {
    g.drawImage(img, 0, y, 720, hauteurs[n]);
    return y + hauteurs[n];
  }, 80);
  Object.assign(document.createElement('a'), { href: c.toDataURL('image/jpeg'), download: 'here-souvenirs.jpg' }).click();
}

export function vueSouvenirs(zone) {
  const d = lire();
  const vues = d.ecoutes || [];
  const dates = [...new Set(d.photos.map((p) => p.date))];
  zone.innerHTML = `
    <small>Mine Kraemer</small><h1>Mes<br>souvenirs</h1>
    <button class="large orange" id="photo">${picto.photo} Prendre une photo</button>
    ${dates.map((j) => `<h2>${j}</h2><div class="vignettes">${d.photos.filter((p) => p.date === j).map((p) => `<img src="${p.src}" alt="Souvenir">`).join('')}</div>`).join('')}
    <h2>Anecdotes débloquées <b>${vues.length}/${place.anecdotes.length}</b></h2>
    ${place.anecdotes.map((a, n) => vues.includes(n)
      ? `<details><summary>${a.titre}</summary><p>${a.texte}</p><button data-n="${n}">${picto.son} Réécouter</button></details>`
      : `<p class="verrou">${a.titre} : à découvrir</p>`).join('')}
    <button class="large" id="save">Enregistrer sur le téléphone</button>
    <p class="centre">en image longue, ou <button class="lien" id="pdf">en PDF</button></p>`;
  zone.querySelector('#photo').onclick = async () => { await photographier(); vueSouvenirs(zone); };
  zone.querySelector('#save').onclick = exporter;
  zone.querySelector('#pdf').onclick = () => print();
  zone.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => ecouter(+b.dataset.n)));
}
