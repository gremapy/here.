import { place } from './data/places.js';
import { logo, etoiles, cinq, picto } from './components/BrandMarks.js';
import { creerScene, viser } from './components/Scene3D.js';
import { vueGuide } from './components/LocalGuideView.js';
import { vueSouvenirs, ecouter, taire } from './components/MemoriesView.js';

const app = document.querySelector('#app');
const $ = (s) => app.querySelector(s);
const rond = (id, nom, icone) => `<button class="rond" id="${id}" aria-label="${nom}">${icone}</button>`;

app.innerHTML = `
  <div class="bar top">
    ${rond('burger', 'Menu', picto.burger)}
    <button id="compas" aria-label="Boussole, recentrer la vue"><span>${picto.cadran}<i>N</i><i>E</i><i>S</i><i>O</i></span>${picto.centre}</button>
    ${rond('soleil', 'Luminosité', picto.lumiere)}
  </div>
  <input class="lum" type="range" min="0.4" max="1.6" step="0.1" value="1" aria-label="Luminosité" hidden>
  <div class="bar bottom">
    <label>${rond('mode', '3D seule', picto.cube)}<span id="nomMode">3D seule</span></label>
    <label>${rond('infos', 'Archives', picto.archives)}Archives</label>
    <label>${rond('souvenirs', 'Mes souvenirs', picto.photo)}Souvenirs</label>
  </div>
  <section class="drawer" hidden>${rond('close', 'Fermer', picto.croix)}<div></div></section>
  <nav class="menu" hidden></nav>
  <div class="home">
    <div class="trois">${etoiles}</div>${logo(true)}<strong>CE QU’ON NE VOIT PAS</strong>
    <div class="cinq">${cinq}</div>
    <button id="start">Commencer la visite</button>
    <p>Mine Kraemer · Volmerange-les-Mines</p>
  </div>`;

const tiroir = $('.drawer');
const contenu = $('.drawer div');
const menu = $('.menu');

function ouvrir(html, plein = false) {
  menu.hidden = true;
  tiroir.hidden = false;
  tiroir.classList.toggle('full', plein);
  contenu.innerHTML = html;
  tiroir.scrollTop = 0;
}

// Voix : un bouton par anecdote, dans les Archives
let joue = null;
function voix(n) {
  joue = joue === n ? null : n;
  joue === null ? taire() : ecouter(n);
  contenu.querySelectorAll('[data-a]').forEach((b) => (b.innerHTML = `${picto.son} ${+b.dataset.a === joue ? 'Couper' : place.anecdotes[b.dataset.a].titre}`));
}

function archives() {
  ouvrir(`<small>Mine Kraemer, Volmerange</small><h1 class="geant">L’âge d’or<br>du fer</h1>
    <p><button id="ongletRecit">Récit</button> <button class="contour" id="ongletPhotos">Photos</button></p>
    <div id="recit">
      <h2>Écouter</h2><p>${place.anecdotes.map((a, n) => `<button data-a="${n}">${picto.son} ${a.titre}</button>`).join(' ')}</p>
      <img src="${place.photos[1].src}" alt="${place.photos[1].legende}">
      <p><b>${place.sousTitre}</b></p>${place.recit}
      <h2>En bref</h2><dl>${place.dates.map(([an, t]) => `<dt>${an}</dt><dd>${t}</dd>`).join('')}</dl>
    </div>
    <div id="album" hidden>${place.photos.map((p) => `<figure><img src="${p.src}" alt="${p.legende}"><figcaption>${p.legende}. Source : rail.lu</figcaption></figure>`).join('')}</div>`);
  const onglet = (photos) => {
    $('#recit').hidden = photos;
    $('#album').hidden = !photos;
    $('#ongletRecit').classList.toggle('contour', photos);
    $('#ongletPhotos').classList.toggle('contour', !photos);
  };
  joue = null;
  contenu.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => voix(+b.dataset.a)));
  $('#ongletRecit').onclick = () => onglet(false);
  $('#ongletPhotos').onclick = () => onglet(true);
}

const scene = creerScene(app);

// Boussole en temps réel (téléphone + HTTPS)
function orienter(e) {
  const cap = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? ((viser(e).cap * 180) / Math.PI + 360) % 360 : null);
  if (cap !== null) $('#compas span').style.transform = `rotate(${-cap}deg)`;
}
addEventListener('deviceorientationabsolute', orienter);
addEventListener('deviceorientation', orienter);

$('#start').onclick = () => {
  window.DeviceOrientationEvent?.requestPermission?.().catch(() => {});
  $('.home').hidden = true;
};
$('#compas').onclick = scene.recentrer;
$('#soleil').onclick = () => ($('.lum').hidden = !$('.lum').hidden);
$('.lum').oninput = (e) => scene.luminosite(e.target.value);
$('#mode').onclick = () => {
  const seule = scene.basculerPaysage();
  $('#mode').innerHTML = seule ? picto.paysage : picto.cube;
  $('#nomMode').textContent = seule ? 'Paysage' : '3D seule';
};
$('#infos').onclick = archives;
$('#souvenirs').onclick = () => { ouvrir(''); vueSouvenirs(contenu); };
$('#close').onclick = () => { taire(); tiroir.hidden = true; };

// Menu burger
const pages = {
  'Recherche': () => {
    ouvrir(`<h1>Recherche</h1><input type="search" aria-label="Rechercher" placeholder="Que cherchez-vous ?">
      <p>${['skip', '1977', 'ARBED'].map((m) => `<button class="mot">${m}</button>`).join(' ')}</p><ul></ul>`, true);
    const textes = new DOMParser().parseFromString(place.recit, 'text/html');
    const champ = contenu.querySelector('input');
    champ.oninput = () => {
      const q = champ.value.trim().toLowerCase();
      contenu.querySelector('ul').innerHTML = q
        ? [...textes.querySelectorAll('p')].filter((n) => n.textContent.toLowerCase().includes(q))
            .map((n) => `<li>${n.textContent}</li>`).join('') || '<li>Aucun résultat.</li>'
        : '';
    };
    contenu.querySelectorAll('.mot').forEach((b) => (b.onclick = () => {
      champ.value = b.textContent;
      champ.oninput();
    }));
  },
  'Autour de vous': () => ouvrir(vueGuide().replace('Recommandations locales', 'Autour de vous'), true),
  'À propos': () => ouvrir(`<h1>À propos</h1>
    <p>« Faire parler les pierres » est mon projet de master à e-artsup Strasbourg.</p>
    <h2>Démarche</h2>
    <p>Tout est parti de mon village. J’y voyais et j’y entendais parler d’un même problème : le manque d’habitants.</p>
    <p>En m’y intéressant, j’ai constaté que mon village n’était pas un cas isolé. D’autres endroits sont touchés eux aussi, et je me suis demandé ce qu’il était possible de faire pour eux.</p>
    <p>Mes recherches m’ont montré que le tourisme pouvait être une piste. Il peut donner envie de venir, de s’arrêter et de porter un autre regard sur un lieu que l’on traverse parfois sans le voir. J’ai donc choisi de concentrer mon projet sur cette question : comment le tourisme peut-il aider à faire revivre un village ?</p>
    <p>Ma réponse s’appelle HERE. Avec un simple téléphone, le visiteur découvre ce qu’on ne voit pas, ou ce qu’on ne voit plus : le lieu en 360°, une voix qui raconte et les images d’autrefois. La mine Kraemer en est le premier exemple.</p>
    <h2>Sources</h2>
    <p>Archives de la mairie, rail.lu, industrie.lu</p>
    <h2>Crédits</h2>
    <p>Raymond Visser<br>M. Vacaro, maire de Volmerange-les-Mines<br>Photos d’archives : rail.lu</p>`, true),
  'Aide': () => ouvrir(`<h1>Aide</h1><p>Glissez pour regarder, pincez pour zoomer. La voix s’écoute dans les Archives.</p>${[
    ['burger', 'Menu'], ['lumiere', 'Luminosité'], ['son', 'Voix'], ['cube', '3D seule'], ['archives', 'Archives'], ['croix', 'Fermer']
  ].map(([i, t]) => `<p>${picto[i]} ${t}</p>`).join('')}`, true),
  'Paramètres': () => {
    ouvrir(`<h1>Paramètres</h1><p><button id="grand">Taille du texte</button></p><p><button id="raz">Recentrer la vue</button></p>
      <h2>Couleurs</h2><p>${[['', 'Terracotta'], ['ocre', 'Ocre'], ['nuit', 'Nuit'], ['olive', 'Olive']]
        .map(([v, t]) => `<button data-v="${v}">${t}</button>`).join(' ')}</p>`, true);
    $('#grand').onclick = () => tiroir.classList.toggle('grand');
    $('#raz').onclick = scene.recentrer;
    contenu.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => (document.documentElement.dataset.duo = b.dataset.v)));
  }
};

menu.innerHTML = `${rond('fermer', 'Fermer', picto.croix)}${logo(false)}<div class="pastilles"></div><div class="trois">${etoiles}</div>`;
for (const [nom, action] of Object.entries(pages)) {
  $('.pastilles').append(Object.assign(document.createElement('button'), { textContent: nom, onclick: action }));
}
$('#burger').onclick = () => (menu.hidden = false);
$('#fermer').onclick = () => (menu.hidden = true);
