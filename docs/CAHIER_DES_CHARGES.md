# Cahier des Charges — Combat des Peuples (Sprites Semi-3D & APK Android)

Ce document fixe les règles exactes à suivre pour produire l'ensemble des graphismes modulaires, les découper proprement, les assembler dans le jeu et générer l'APK Android final.

---

## 1. Norme Technique des Planches 12 Images (`4×3`)

Chaque planche d'animation principale (personnage complet par ethnie/sexe ou corps de base neutre) suit strictement ce gabarit :

- **Format** : PNG avec fond transparent (`RGBA`), aucun texte, aucune ligne de grille, aucune ombre au sol.
- **Grille** : `4 colonnes × 3 lignes` = **12 vignettes carrées** de `256×256 px` (soit `1024×768 px` au total).
- **Orientation & style** : profil latéral droit strict (`90°`), rendu **semi-3D stylisé** (volumes nets, éclairage uniforme), pieds alignés à `94%` de la hauteur de chaque vignette (`feet: 0.94`, `ax: 0.5`).
- **Répartition standard des 12 frames** :
  - **Frame 0–1** : `idle` (garde respiratoire)
  - **Frame 2–3** : `walk` (marche en garde)
  - **Frame 4–5** : `punch` (préparation + frappe poing)
  - **Frame 6–7** : `kick` (préparation + coup de pied)
  - **Frame 8** : `block` (garde fermée)
  - **Frame 9** : `jump` (saut en l'air)
  - **Frame 10** : `hit` (coup reçu / recul)
  - **Frame 11** : `ko` (chute / au sol)

> **Astuce modulaire** : les corps de base et pièces modulaires sont générés en **gris neutre clair** afin que `getTintedImage()` applique dynamiquement la couleur de peau, des cheveux et des vêtements.

---

## 2. Catalogue des « Petites Pièces » (Module de Création)

Toutes les pièces ci-dessous sont gérées par `www/assets/sprites/manifest.json` et `www/src/render/sprite-engine.js` :

| Catégorie | Pièces à produire (neutres, teintables) | Z-order |
| :--- | :--- | :--- |
| **Corps (`bodies`)** | `male_slim`, `male_athletic`, `male_muscular`, `male_ripped`, `male_sumo` + équivalents `female_*` + 3 boss `alien` | Couche 2 |
| **Têtes (`heads`)** | `oval`, `square`, `round`, `angular` | Couche 3 |
| **Yeux (`eyes`)** | `normal`, `fierce`, `calm`, `wide`, `glow` | Couche 4 |
| **Chaussures (`shoes`)** | `wraps` (bandages), `sandals`, `boots`, `sneakers` | Couche 5 |
| **Bas (`bottoms`)** | `short`, `full`, `wide`, `skirt` (pagne), `mawashi` (sumo), `kilt` | Couche 6 |
| **Hauts (`tops`)** | `crop` (brassière/bandeau), `tunic`, `gi` (kimono), `armor` (plastron) | Couche 7 |
| **Coiffures (`hair`)** | `short`, `fade`, `afro`, `knot`, `bun`, `spiky`, `mohawk` (avant) ; `long`, `pony`, `braids`, `dreads` (arrière) | Couches 1 & 11 |
| **Accessoires (`accessories`)** | `belt`, `glove`, `beads`, `band`, `mask`, `facial_stubble/goatee/beard/mustache`, 7 couvre-chefs (`hat_*`) | Couches 8–10, 12–13 |
| **Armes (`weapons`)** | `stick` (bâton), `spear` (lance), `blade` (sabre/machette), `tonfa`, `nunchaku` | Couche 14 |

---

## 3. Plan de Production par Lots

1. **Lot 1 — Fondations (Terminé pour `idle` de base)** : `male_athletic_idle.png`, `female_athletic_idle.png`, `skirt_idle.png`, `crop_idle.png`.
2. **Lot 2 — Corps complets 12 frames** : décliner les 5 morphologies (`slim`, `athletic`, `muscular`, `ripped`, `sumo`) pour Homme et Femme sur la grille 12 frames (`4×3`).
3. **Lot 3 — Catalogue des petites pièces** : générer les planches isolées des coiffures, yeux, têtes, hauts, bas, chaussures, accessoires et armes.
4. **Lot 4 — Planches 12 images par ethnie (Mâle & Femme)** :
   - **Vague 1 (Afrique de l'Ouest)** : Togo (*Evala*, *Adossa*), Sénégal (*Laamb*, *Njom*), Nigeria (*Dambe*, *Gidigbo*).
   - **Vague 2 (Reste de l'Afrique & Monde)** : Éthiopie, RDC, Japon (*Sumo*, *Karaté*), Chine, Thaïlande, Brésil, France, etc. (48 pays / 60 disciplines au total).
5. **Lot 5 — Assemblage final & APK Android** :
   - Découpage automatique et validation `manifest.json`.
   - Test complet sur navigateur (`npm run dev`), synchronisation Capacitor (`npx cap sync android`) et compilation de l'APK installable dans Android Studio.
