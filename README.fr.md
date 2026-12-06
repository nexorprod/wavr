<div align="center">

<img src="app-icon.png" width="112" alt="Icône WAVR">

# WAVR

**Transforme n'importe quel son en vidéo visualizer propre, prête à poster. Sur PC et mobile.**

Waveforms réactives · Fonds animés façon Wrapped · Particules · Export MP4 30/60 fps

<sub>Créé par <b>Nexor</b></sub>

[![Release](https://img.shields.io/github/v/release/nexorprod/wavr?style=flat-square&color=fa2d48&label=t%C3%A9l%C3%A9charger)](https://github.com/nexorprod/wavr/releases/latest)
![Plateformes](https://img.shields.io/badge/plateformes-Windows%20%7C%20Android-111?style=flat-square)
![Rust](https://img.shields.io/badge/Rust-Tauri%202-b7410e?style=flat-square&logo=rust&logoColor=white)
[![Licence : MIT](https://img.shields.io/badge/licence-MIT-555?style=flat-square)](LICENSE)

[English](README.md) · **Français** · [Patch notes](CHANGELOG.md)

<br>

<img src="docs/screenshot-desktop.png" width="74%" alt="WAVR sur PC">&nbsp;&nbsp;<img src="docs/demo.gif" width="22%" alt="Vidéo exportée">

</div>

---

## ✦ Fonctionnalités

| | |
|---|---|
| 🎚️ **13 visualizers** | Miroir, Barres, Ligne, Vague, Montagne, LED, Cercle, Onde ronde, Blob, Diamant, Hexagone, Triangle, Étoile. Couleur, dégradé, taille, rotation et lueur réglables |
| 🌀 **Fonds** | *Ondes* (anneaux façon Spotify Wrapped), *Gradient flou* ou *Couleur unie*. 3 couleurs au choix |
| 🔊 **Réactif au son** | Le fond, la waveform et les particules suivent les basses et l'énergie du morceau |
| ✨ **Particules** | Jaillissent du centre à chaque basse, avec un fondu d'opacité vers les bords |
| ✂️ **Choix du passage** | 15 / 30 / 60 / 90 s comme dans les stories Insta. WAVR choisit automatiquement le passage le plus intense |
| 🔗 **Import par lien** | Colle un lien YouTube ou SoundCloud (PC) |
| 💾 **Presets** | 8 looks intégrés, plus enregistrer, charger, supprimer, exporter et importer les tiens |
| 🎬 **Export MP4** | H.264 + AAC, 30 ou 60 fps, 720p / 1080p, en 9:16, 1:1 ou 16:9 |
| 🖼️ **Cover** | Ta cover au centre (rond, carré, diamant, hexagone), qui pulse sur les basses ou tourne comme un vinyle. Couleurs auto depuis la cover en option |
| 💥 **Effets sur les drops** | Zoom, secousse, flash, glitch et décalage RGB, seulement sur les grosses basses |
| 🎞️ **Filtres** | VHS, Film, Cinéma, Kaléidoscope |
| 🌌 **Couches en plus** | 2e visualizer, hyperespace, ta propre image ou vidéo en fond |
| 🔁 **Boucle parfaite** | La fin se fond dans le début (durée, raccord et courbe réglables). Idéal pour un Spotify Canvas |
| 🎬 **Intro / outro** | Titre animé (fondu, glissé, machine à écrire) et fondu au noir |
| ⏱️ **Barre de progression** | Façon lecteur, avec le temps |
| 🧊 **Export transparent** | WebM avec canal alpha, pour After Effects, Premiere ou DaVinci |
| 📦 **Export en série** | Les 3 formats d'un coup, et une file pour plusieurs sons |
| 📲 **Repères TikTok / Reels** | Montre les zones cachées par l'interface de l'appli (aperçu seulement) |
| 💾 **Projets** | Sauvegarde le son, le passage et tous les réglages dans un fichier `.wavr` |
| ↩️ **Annuler / refaire** | Ctrl+Z / Ctrl+Y sur tous les réglages, plus un bouton 🎲 *Surprends-moi* |
| 📤 **Partage** | Menu de partage natif sur Android et Windows juste après l'export |
| 📱 **Interface style iOS** | Mode Simple pour aller vite, mode Avancé pour tout contrôler |

## ⬇️ Télécharger

Prends la dernière version dans **[Releases](https://github.com/nexorprod/wavr/releases/latest)** :

| Plateforme | Fichier | Installation |
|---|---|---|
| **Windows** 10 / 11 | `Wavr_x.x.x_x64-setup.exe` | Lance l'installateur |
| **Android** 8+ | `WAVR-android.apk` | Ouvre le fichier sur ton tel et autorise les *sources inconnues* |

> Pas encore de version iOS / macOS (il faut une signature développeur Apple).

## 🚀 Prise en main

1. **Importe** un son : un fichier (MP3, WAV, M4A, FLAC, OGG) ou un lien YouTube / SoundCloud.
2. Choisis un **preset**, puis ajuste les couleurs, la waveform et le fond.
3. Choisis un **passage** (ou garde le son en entier).
4. Règle le **format**, les **fps** et la **résolution**.
5. Clique sur **Exporter en MP4**.

<div align="center">
<img src="docs/screenshot-mobile.png" width="260" alt="WAVR sur mobile">
</div>

## 🛠️ Compiler soi-même

### Prérequis
- [Rust](https://rustup.rs) (stable)
- [Node.js](https://nodejs.org) 20+
- **Windows :** Visual Studio Build Tools avec *Développement Desktop en C++*
- **Android :** Android Studio (SDK + NDK) et Java 17

> Sur Windows, `installer-outils.bat` installe tout d'un coup.

### Commandes

```bash
npm install

npm run dev                 # lancer l'app PC
npm run build               # créer l'installateur PC

npx tauri android init      # la première fois seulement
npm run android             # créer l'APK Android
```

Sur Windows, tu peux aussi double-cliquer sur `lancer-pc.bat` ou `creer-installateur-pc.bat`.

### Compilation automatique
Chaque push sur `main` compile Windows et Android sur GitHub Actions et publie les fichiers dans **Releases** ([`.github/workflows/build.yml`](.github/workflows/build.yml)).

## 🧩 Fonctionnement

```
┌──────────────────────── WebView (src/) ────────────────────────┐
│  Décodage audio → analyse FFT (bandes, basses, kick, énergie)  │
│        ↓                                                       │
│  Rendu Canvas 2D (fond · particules · waveform · texte)        │
│        ↓                                                       │
│  WebCodecs (H.264 / AAC) → mp4-muxer → flux MP4                │
└───────────────────────────────┬────────────────────────────────┘
                                │ IPC Tauri
┌──────────────────────── Rust (src-tauri/) ──────────────────────┐
│  Fenêtre d'enregistrement · écriture en flux · import yt-dlp    │
└─────────────────────────────────────────────────────────────────┘
```

- **L'aperçu et l'export utilisent le même moteur** : la vidéo est exactement ce que tu vois.
- L'export se fait **image par image**, pas en temps réel. Une vidéo en 60 fps est donc toujours fluide, même sur un PC lent.
- La vidéo est **écrite sur le disque par morceaux de 4 Mo** : même un long son ne sature pas la mémoire, y compris sur téléphone.

### Organisation du code

```
wavr/
├── src/                  # interface + moteur de rendu
│   ├── index.html
│   ├── style.css         # design inspiré d'iOS
│   ├── app.js            # analyse, rendu, presets, passage, export
│   └── mp4-muxer.js      # conteneur MP4 (inclus)
├── src-tauri/            # app Rust
│   ├── src/lib.rs        # enregistrement des fichiers, import par lien
│   └── tauri.conf.json
├── docs/                 # images du README
└── .github/workflows/    # compilation automatique
```

## 🗺️ À venir

- [x] Cover, filtres, boucles, export transparent
- [ ] Import par lien sur Android
- [ ] Paroles synchronisées (.lrc)
- [ ] Version Android légère et signée
- [ ] Versions macOS et iOS

## ⚖️ Mentions légales

L'import par lien utilise [yt-dlp](https://github.com/yt-dlp/yt-dlp). Utilise-le uniquement avec des sons qui t'appartiennent ou que tu as le droit d'utiliser. Spotify n'est pas pris en charge, car ses sons sont protégés (DRM).

## 📄 Licence

[MIT](LICENSE) © Nexor ([@nexorprod](https://github.com/nexorprod))
