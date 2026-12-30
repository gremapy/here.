import { place } from '../data/places.js';
import { recommandations } from '../data/localRecommendations.js';

// Carte OpenStreetMap, itinéraire et bonnes adresses
export function vueGuide() {
  const { lat, lon } = place.gps;
  const bbox = [lon - 0.012, lat - 0.007, lon + 0.012, lat + 0.007].join(',');
  const route = (destination) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
  return `
    <h1>Recommandations locales</h1>
    <iframe title="Carte" height="220" src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${lat},${lon}"></iframe>
    <a class="btn" target="_blank" rel="noopener" href="${route('Mine Kraemer, Volmerange-les-Mines')}">Itinéraire vers la mine</a>
    <ul class="adresses">${recommandations.map((r) => `
      <li>
        <div><b>${r.nom}</b><span>${r.type}</span><span>${r.adresse}</span>${r.horaires ? `<span>${r.horaires}</span>` : ''}</div>
        <a aria-label="Itinéraire et horaires : ${r.nom}" target="_blank" rel="noopener" href="${route(`${r.nom}, ${r.adresse}, 57330 Volmerange-les-Mines`)}">Y aller</a>
      </li>`).join('')}</ul>`;
}
