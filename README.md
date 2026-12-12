# Combat des Peuples — Édition Mondiale (Android & Web)

Version restructurée et modulaire du jeu de combat **Combat des Peuples**, prête pour **GitHub** et l'empaquetage **Android** (via Capacitor / Android Studio) avec un moteur de **sprites modulaires semi-3D de profil** permettant de changer dynamiquement la peau, les vêtements, la coiffure et les accessoires.

## Contenu du jeu analysé
- **48 pays** répartis sur **5 continents** (`Afrique`, `Amériques`, `Asie`, `Europe`, `Océanie`)
- **60 disciplines martiales** (dont disciplines secrètes et 3 boss Xylon : *Zorg’Thak*, *Vex’Rahl*, *Kael’Zhul l’Ultima*)
- **174 combattants** jouables + créateur de combattant personnalisé (`localStorage`)
- **40 arènes** dynamiques avec effets météo, foule et éclairages
- **Modes de jeu** : Tournoi mondial (11 combats), Solo avancé (12 vagues), Combat rapide, Entraînement, Démonstration, 2 joueurs même téléphone (1v1 et Relais 5v5), 2 appareils Wi-Fi (WebRTC P2P sans serveur)

## Structure du projet
```text
combat-des-peuples/
├── package.json
├── capacitor.config.json
├── .gitignore
├── docs/
│   ├── ARCHITECTURE.md       # Détail de chaque dossier et module JS/CSS
│   └── SPRITE_PIPELINE.md    # Guide du système de sprites semi-3D de profil
└── www/
    ├── index.html
    ├── manifest.json
    ├── css/
    │   ├── base.css
    │   ├── controls.css
    │   └── hud.css
    ├── assets/
    │   ├── audio/
    │   └── sprites/
    │       ├── manifest.json
    │       ├── bodies/
    │       ├── hair/
    │       ├── tops/
    │       ├── bottoms/
    │       └── accessories/
    └── src/
        ├── core/             # config.js, utils.js
        ├── data/             # countries.js, disciplines.js, archetypes.js, custom-fighters.js
        ├── audio/            # audio-engine.js, music-ambient.js
        ├── engine/           # input.js, combat.js, ai.js, match.js
        ├── render/           # stages.js, puppet.js, sprite-engine.js, camera-hud.js
        ├── net/              # webrtc-p2p.js
        ├── ui/               # menus.js, creator-demo.js, options.js, layout-editor.js
        └── main.js           # Boucle principale et initialisation
```

## Démarrage rapide (GitHub & Android)
1. **Tester sur navigateur** :
   ```bash
   npm run dev
   ```
2. **Exporter vers Android (Capacitor)** :
   ```bash
   npm install
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
   Compilez ensuite l'APK / AAB directement depuis Android Studio.
