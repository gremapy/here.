// Vue 360° : le panorama est projeté autour du visiteur (WebGL, sans bibliothèque)
const VERTEX = 'attribute vec2 p; varying vec2 v; void main() { v = p; gl_Position = vec4(p, 0., 1.); }';
const FRAGMENT = `precision highp float;
varying vec2 v; uniform sampler2D t; uniform float lon, lat, champ, ratio;
void main() {
  vec3 r = normalize(vec3(v.x * champ * ratio, v.y * champ, 1.));
  r.yz = vec2(r.y * cos(lat) + r.z * sin(lat), r.z * cos(lat) - r.y * sin(lat));
  float a = atan(r.x, r.z) + lon;
  gl_FragColor = texture2D(t, vec2(fract(0.5 + a / 6.2831853), 0.5 - asin(r.y) / 3.1415927));
}`;

// Angles du téléphone -> cap (vers l'est positif) et hauteur du regard, en radians
export function viser({ alpha, beta, gamma }) {
  const [a, b, g] = [alpha, beta, gamma].map((v) => (v * Math.PI) / 180);
  const x = -(Math.cos(a) * Math.sin(g) + Math.sin(a) * Math.sin(b) * Math.cos(g));
  const y = -(Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.sin(b) * Math.cos(g));
  const z = -(Math.cos(b) * Math.cos(g));
  return { cap: Math.atan2(x, y), hauteur: Math.asin(Math.max(-1, Math.min(1, z))) };
}

export function creerScene(app) {
  const scene = document.createElement('div');
  scene.className = 'scene';
  scene.innerHTML = '<canvas></canvas><img class="objet" src="assets/objet.png" alt="Locomotive" hidden>';
  app.append(scene);
  const canvas = scene.querySelector('canvas');
  const objet = scene.querySelector('.objet');
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });

  const programme = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(programme, s);
  }
  gl.linkProgram(programme);
  gl.useProgram(programme);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (nom) => gl.getUniformLocation(programme, nom);

  // TODO: MODIFIER ICI la direction de départ (radians)
  let lon = -0.28, lat = -0.05, champ = 0.85, zoomObjet = 1, ecart = 0, ancien = null, pret = false;
  const doigts = new Map();
  const borner = (v, min, max) => Math.max(min, Math.min(max, v));

  function dessiner() {
    objet.style.transform = `scale(${zoomObjet})`;
    if (!pret) return;
    const l = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    const h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2));
    if (canvas.width !== l || canvas.height !== h) Object.assign(canvas, { width: l, height: h });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u('lon'), lon);
    gl.uniform1f(u('lat'), lat);
    gl.uniform1f(u('champ'), champ);
    gl.uniform1f(u('ratio'), canvas.width / canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const axe of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, axe, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    pret = true;
    dessiner();
  };
  image.src = 'assets/panorama.jpg';
  addEventListener('resize', dessiner);

  // Un doigt : tourner. Deux doigts : zoomer.
  scene.onpointerdown = (e) => doigts.set(e.pointerId, e);
  scene.onpointerup = scene.onpointercancel = scene.onpointerleave = (e) => {
    doigts.delete(e.pointerId);
    ecart = 0;
    if (!doigts.size) reprendre();
  };
  scene.onpointermove = (e) => {
    const avant = doigts.get(e.pointerId);
    if (!avant) return;
    doigts.set(e.pointerId, e);
    if (doigts.size === 2) {
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (ecart) {
        champ = borner((champ * ecart) / d, 0.3, 1);
        zoomObjet = borner((zoomObjet * d) / ecart, 1, 2.5);
      }
      ecart = d;
    } else {
      lon -= (e.clientX - avant.clientX) * champ * 0.004;
      lat = borner(lat + (e.clientY - avant.clientY) * champ * 0.004, -1.2, 1.2);
    }
    dessiner();
  };

  // Gyroscope : on suit la direction visée par l'arrière du téléphone
  // TODO: MODIFIER ICI les réglages
  const DOUCEUR = 0.12;                    // petit = plus doux, grand = plus réactif
  const SEUIL = (0.4 * Math.PI) / 180;     // tremblements ignorés (0,4 degré)
  let cible = null, capPrecedent = null, decalage = 0, animation = null;
  const ecartAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function animer() {
    const dLon = ecartAngle(cible.lon - lon);
    const dLat = borner(cible.lat + decalage, -1.2, 1.2) - lat;
    lon += dLon * DOUCEUR;
    lat += dLat * DOUCEUR;
    dessiner();
    animation = Math.abs(dLon) + Math.abs(dLat) > 0.002 ? requestAnimationFrame(animer) : null;
  }

  addEventListener('deviceorientation', (e) => {
    if (e.alpha === null) return;
    const { cap, hauteur } = viser(e);
    // Téléphone presque à plat : la direction devient instable, on la garde
    const stable = Math.abs(hauteur) < 1.2;
    cible ??= { lon, lat: hauteur };
    if (capPrecedent !== null && stable && !doigts.size) {
      const tour = ecartAngle(cap - capPrecedent);
      if (Math.abs(tour) < SEUIL) return void suivre(hauteur);
      cible.lon += tour;
    }
    capPrecedent = cap;
    suivre(hauteur);
  });

  function suivre(hauteur) {
    if (doigts.size) return;
    if (Math.abs(hauteur - cible.lat) > SEUIL) cible.lat = hauteur;
    animation ??= requestAnimationFrame(animer);
  }

  // Après un glissement au doigt, le gyroscope repart de la nouvelle position
  function reprendre() {
    if (!cible) return;
    decalage = lat - cible.lat;
    cible.lon = lon;
  }

  return {
    luminosite: (v) => (scene.style.filter = `brightness(${v})`),
    recentrer() {
      decalage = 0;
      if (animation) cancelAnimationFrame(animation);
      animation = null;
      cible = null;
      capPrecedent = null;
      lon = -0.28;
      lat = -0.05;
      champ = 0.85;
      zoomObjet = 1;
      dessiner();
    },
    basculerPaysage() {
      objet.hidden = !objet.hidden;
      canvas.style.visibility = objet.hidden ? 'visible' : 'hidden';
      return !objet.hidden;
    }
  };
}
