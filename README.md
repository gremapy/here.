# HERE : faire parler les pierres
Web app mobile de tourisme patrimonial (mine Kraemer). HTML, CSS et JavaScript, sans installation.

## Tester
Ne pas double-cliquer sur `index.html` (les modules JS seraient bloqués).

    python3 -m http.server 8000

Puis ouvrir http://localhost:8000. Caméra et gyroscope sur téléphone demandent du HTTPS : utiliser GitHub Pages.

## Mettre sur GitHub
1. Créer un dépôt vide `here` sur github.com.
2. Dans le dossier :

        git init
        git add .
        git commit -m "Prototype HERE"
        git branch -M main
        git remote add origin https://github.com/TON-COMPTE/here.git
        git push -u origin main

3. Settings > Pages > Deploy from a branch > `main` / `(root)`.
4. Ouvrir sur le téléphone `https://TON-COMPTE.github.io/here/`.

Pour modifier le projet : voir `GUIDE_MODIFICATION.md`.
