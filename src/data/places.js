// Textes et médias du lieu
export const place = {
  nom: 'Grube Kraemer (Wollmeringen)',
  titre: 'L’âge d’or du fer à Volmerange : la mine Kraemer',
  sousTitre: 'Du fond de la terre aux hauts fourneaux transfrontaliers',
  // TODO: MODIFIER ICI les coordonnées (valeur APPROCHÉE : village, pas la mine)
  gps: { lat: 49.443, lon: 6.082 },
  // TODO: MODIFIER ICI les photos d'archives (et leurs crédits)
  photos: [
    { src: 'assets/archives/minekraemeralsthom73.jpg', legende: 'Un train de wagonnets sort de la galerie' },
    { src: 'assets/archives/kraemer9_12_82a.jpg', legende: 'Mineurs près des locomotives' },
    { src: 'assets/archives/minekraemer12__1_.jpg', legende: 'La voie et le carreau de la mine' },
    { src: 'assets/archives/adu184.jpg', legende: 'Entrée du tunnel « Langenberg » (légende d’origine, 7.6.27)' },
    { src: 'assets/archives/amf2.jpg', legende: 'Locomotive électrique' },
    { src: 'assets/archives/minekraemerek.jpg', legende: 'Portail de la galerie' },
    { src: 'assets/archives/minekraemer12.jpg', legende: 'Voies et bâtiment' },
    { src: 'assets/archives/minekraemer.jpg', legende: 'Un portail envahi par la végétation' },
    { src: 'assets/archives/volmerangeeduardstollen.jpg', legende: 'L’Eduard-Stollen, galerie datée de 1903' }
  ],
  // TODO: MODIFIER ICI : la voix ne raconte que ces anecdotes (audio : chemin d'un MP3, sinon voix de synthèse)
  anecdotes: [
    { titre: 'Le skip', audio: '', texte: 'En 1958, l’installation du skip, une benne de grand débit, dans le puits principal a mécanisé et accéléré la remontée du minerai.' },
    { titre: 'Les locomotives', audio: '', texte: 'Des locomotives électriques sortaient des galeries de Volmerange avec de lourds wagonnets, vers l’usine de Dudelange.' }
  ],
  // TODO: MODIFIER ICI la frise
  dates: [['1906', 'Début de l’extraction officielle'], ['1911', 'Rattachement à l’ARBED'], ['1958', 'Arrivée du skip'], ['1977', 'Fermeture définitive']],
  // TODO: MODIFIER ICI le récit
  recit: `
    <h2>Une mine à la frontière</h2>
    <p>La mine Kraemer (Grube Kraemer) se trouve à cheval sur la frontière. L’extraction officielle commence en 1906, sous administration allemande. En 1911, la mine rejoint l’ARBED, un grand groupe sidérurgique.</p>
    <p>Des locomotives électriques sortaient des galeries de Volmerange avec de lourds wagonnets. Elles emmenaient le minerai à l’usine de Dudelange, juste de l’autre côté de la frontière.</p>
    <h2>La vie des mineurs</h2>
    <p>Les mineurs extrayaient la « minette lorraine », un minerai de fer couleur rouille. Les anciens se souviennent du bruit des marteaux piqueurs, de la poussière et de la pénombre.</p>
    <p>En 1958, une grande benne appelée « skip » est installée dans le puits principal. Elle remonte le minerai plus vite et soulage le travail au fond.</p>
    <p>Autour de la mine, les familles vivaient au rythme des « 3 huit ». Entre voisins des deux côtés de la frontière, la solidarité était essentielle.</p>
    <h2>La fermeture</h2>
    <p>La mine ferme le 31 décembre 1977. La sidérurgie est en crise, et la minette n’est plus rentable face aux minerais importés.</p>
    <p><small>Sources : rail.lu (1901), rail.lu (UKB 133), industrie.lu</small></p>`
};
