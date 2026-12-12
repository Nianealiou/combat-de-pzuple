# Architecture Technique — Combat des Peuples

Le fichier monolithique d'origine (5 453 lignes) a été découpé en **3 feuilles de style CSS** et **22 modules JavaScript** ordonnés par couches, sans dépendances circulaires.

## 1. Couche `www/css/`
- `base.css` : mise en page globale, thème sombre, cartes, boutons, menus de sélection et créateur.
- `controls.css` : D-pad tactile, joystick analogique virtuel, boutons d'attaque, mode 2J scindé à 180° et éditeur de disposition tactile.
- `hud.css` : barres de vie/énergie, portraits, timer, annonces KO/Round et overlays de fin de match.

## 2. Couche `www/src/core/`
- `config.js` : constantes physiques (`GROUND=338`, `LEFTB=24`, `RIGHTB=776`, `GRAV=1900`, `JUMP=700`), résolution logique `800×450`, états globaux (`G`, `OPT`, `KEYS`), et réglages persistés (`localStorage`).
- `utils.js` : utilitaires mathématiques (`clamp`, `lerp`, `rgba`), gestion du canvas HiDPI, resize responsive et helpers DOM.

## 3. Couche `www/src/data/`
- `countries.js` : `CONT` (5 continents), `COUNTRIES` (48 pays, drapeaux, codes, spécialités).
- `disciplines.js` : `DISC` (60 disciplines martiales), coups spéciaux, ultimes (`ULT`), enchaînements et modificateurs de style.
- `archetypes.js` : `CHAMPS`, `FIGHTERS` (174 combattants), profils morphologiques et tenues (`look`: peau, coiffure, haut, bas, ceinture, accessoires).
- `custom-fighters.js` : gestion des combattants personnalisés (`cdp_custom`) et sauvegarde locale.

## 4. Couche `www/src/audio/`
- `audio-engine.js` : synthèse Web Audio API (impacts, coups, voix formants, annonceur `speechSynthesis`, support pack audio `#audiopack`).
- `music-ambient.js` : thèmes musicaux procéduraux par continent/arène et ambiance de foule.

## 5. Couche `www/src/engine/`
- `input.js` : capture clavier, D-pad, joystick virtuel, buffer d'inputs et détection de double-tap course/esquive.
- `combat.js` : moteur de hitbox/hurtbox, garde, esquive, projection (`clinch`), combo, jauge d'énergie et coups ultimes.
- `ai.js` : intelligence artificielle multi-niveaux (distance, garde réactive, punitions, combos et comportement des boss).
- `match.js` : boucle de round, timer, mode Tournoi (11 étapes), Solo avancé (12 vagues), Relais 5v5 et gestion des KO.

## 6. Couche `www/src/render/`
- `stages.js` : 40 arènes (`STAGES`) avec décors, sols, arrière-plans animés et particules.
- `puppet.js` : moteur procédural IK (`ik()`, `computePose()`, `drawPuppet()`) conservé comme repli automatique si un sprite PNG est absent.
- `sprite-engine.js` : moteur hybride `SPR` (planches complètes) + `MOD_SPR` (sprites modulaires semi-3D de profil par couches + recoloration dynamique `getTintedImage()`).
- `camera-hud.js` : caméra dynamique (zoom/pan), effets d'impact, particules et affichage HUD.

## 7. Couche `www/src/net/`
- `webrtc-p2p.js` : multijoueur Wi-Fi sans serveur via WebRTC DataChannel et compression `deflate-raw`.

## 8. Couche `www/src/ui/` & `www/src/main.js`
- `menus.js` : navigation entre écrans, sélection de pays/combattant, mode Tournoi et Solo avancé.
- `creator-demo.js` : interface de création de combattant (visage, coiffure, tenue, couleurs, discipline) et mode Démonstration.
- `options.js` : réglages graphiques (`GFX`), audio, difficulté et contrôles.
- `layout-editor.js` : éditeur tactile glisser-déposer et redimensionnement des boutons P1/P2.
- `main.js` : point d'entrée (`requestAnimationFrame`), chargement des sprites et boucle de rendu/simulation.
