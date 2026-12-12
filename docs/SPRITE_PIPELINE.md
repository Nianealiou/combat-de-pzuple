# Pipeline des Sprites Modulaires Semi-3D de Profil

Le moteur `MOD_SPR` (`www/src/render/sprite-engine.js`) remplace progressivement le pantin en code (`drawPuppet`) par des **planches de sprites PNG semi-3D de profil** découpées en couches indépendantes.

## 1. Principe de superposition (Z-order)
Pour chaque combattant, `drawModularFighter()` empile les couches dans cet ordre exact :
1. `hair` (si `zBehind: true`, ex. cheveux longs, tresses, queue de cheval, dreads)
2. `bodies` (`male_standard`, `female_standard`, `male_heavy`, `female_heavy`, `alien`, `alien2`, `alien3`) teinté avec `look.skin`
3. `bottoms` (`short`, `pants`, `wide`, `skirt`, `kilt`) teinté avec `look.bottom`
4. `tops` (`top_full`, `top_female`) teinté avec `look.top` / `look.topF`
5. `accessories.belt` teinté avec `look.belt`
6. `hair` (si `zBehind: false`, ex. `short`, `fade`, `afro`, `bun`, `spiky`, `mohawk`) teinté avec `look.hair`
7. `accessories.band` (bandeau) teinté avec `look.band`
8. `accessories['hat_' + look.hat]` (`conical`, `fez`, `turban`, `headwrap`, `cap`, `kufi`) teinté avec `look.hatc`
9. `accessories.mask` teinté avec `look.mask`
10. `accessories.stick` (arme)

## 2. Format des planches PNG (Sprite Sheets)
- **Vue** : profil latéral droit (le moteur inverse automatiquement via `scale(-1, 1)` quand le combattant regarde à gauche).
- **Style visuel** : semi-3D de profil avec ombrage volumétrique neutre (niveaux de gris clairs pour les parties `tintable: true`) afin que `getTintedImage()` applique fidèlement les couleurs de peau, cheveux et tissus via `multiply` + `destination-in`.
- **Grille recommandée** : cellules carrées `256×256 px` sur fond transparent (`RGBA`), alignées sur le même point d'ancrage (`ax: 0.5`, `feet: 0.94`, `stand: 0.8`).

## 3. Animations prises en charge
Le moteur résout automatiquement l'animation demandée avec repli (`ANIM_FALLBACK`) :
- Essentielles (Phase 1) : `idle` (4 frames), `walk` (6 frames), `punch` (4 frames), `kick` (4 frames), `hit` (2 frames), `ko` (3 frames)
- Avancées (Phase 2) : `jump`, `crouch`, `block`, `run`, `dodge`, `sweep`, `special`, `ult`, `win`

## 4. Déclaration dans `www/assets/sprites/manifest.json`
Exemple d'ajout d'une planche `idle` pour le corps masculin standard :
```json
"male_standard": {
  "stand": 0.8,
  "feet": 0.94,
  "tintable": true,
  "anims": {
    "idle": { "src": "bodies/male_standard_idle.png", "n": 4, "cols": 4, "rows": 1, "fps": 8, "ax": 0.5 }
  }
}
```
Tant qu'une animation ou une couche n'est pas encore générée, aucun crash ne se produit : le jeu affiche automatiquement le rendu vectoriel `drawPuppet()` en repli.
