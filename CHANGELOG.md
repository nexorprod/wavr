# Patch notes WAVR

Toutes les nouveautés de WAVR, de la plus récente à la plus ancienne.
Créé par **Nexor**.

---

## v0.6.0 · La grosse mise à jour

### 🖼️ Cover
- Ajoute ta **pochette au centre** de la vidéo : ronde, carrée, en diamant ou en hexagone
- Elle **pulse sur les basses** ou **tourne comme un vinyle**, avec un contour en option
- **Couleurs auto depuis la cover** (à activer) : le fond, les particules et le dégradé prennent les couleurs de ta pochette

### 💥 Effets sur les drops
- **Zoom**, **secousse**, **flash**, **glitch** et **décalage RGB**, chacun activable séparément
- Ils se déclenchent seulement sur les grosses basses, avec un réglage de **sensibilité**

### 🎞️ Filtres
- **VHS** : lignes de balayage, bande de bruit qui défile, couleurs décalées
- **Film** : teinte chaude, scintillement, poussières et rayures
- **Cinéma** : bandes noires en haut et en bas
- **Kaléidoscope** : image en miroir sur 4 côtés

### 🌌 Nouvelles couches
- **2e visualizer** : un deuxième visualizer avec son propre style, sa couleur, sa taille, sa position et son opacité
- **Hyperespace** : nouveau mode de particules, des étoiles qui foncent vers toi et accélèrent sur les basses
- **Image ou vidéo en fond** : ta propre photo ou boucle vidéo, avec flou, assombrissement et zoom sur les basses

### 🎬 Animation
- **Intro animée** : le titre apparaît en fondu, en glissé ou en machine à écrire
- **Fondu au noir** à la fin, avec une durée réglable
- **Barre de progression** façon lecteur, avec le temps, en haut ou en bas
- **Boucle parfaite** : la fin se fond dans le début, sans coupure ni à l'image ni au son
  - durée de la boucle, durée du raccord et courbe (douce ou linéaire) réglables
  - option pour garder ou couper le son
  - idéal pour un Spotify Canvas ou une boucle Insta

### 📦 Export
- **Fond transparent** : export en WebM avec canal alpha, pour After Effects, Premiere (avec plugin) ou DaVinci
- **Les 3 formats d'un coup** : 9:16, 1:1 et 16:9 en un seul clic
- **File d'export** : choisis plusieurs sons et ils s'exportent à la suite avec les mêmes réglages
- **Partager** juste après l'export sur Android, **Afficher dans le dossier** sur PC
- **Repères TikTok / Reels** dans l'aperçu : ils montrent les zones cachées par l'interface de l'appli et ne sont jamais exportés

### 🛠️ Confort
- **Projets `.wavr`** : sauvegarde le son, la cover, le fond, le passage et tous les réglages, et rouvre-les plus tard
- **Annuler / Refaire** sur tous les réglages (boutons en haut, ou Ctrl+Z / Ctrl+Y)
- **🎲 Surprends-moi** : génère un look au hasard (couleurs, fond, visualizer, effets)
- **Passage à durée libre** : tire sur les bords du cadre pour choisir la durée exacte
- **Glisser-déposer** : un son, une image (elle devient la cover), une vidéo (elle devient le fond) ou un projet `.wavr`
- La barre de scroll du panneau est masquée

---

## v0.5.0 · Plus de visualizers

- **8 nouveaux visualizers** (13 au total) : **Diamant**, **Hexagone**, **Triangle**, **Étoile**, **Blob**, **Onde ronde**, **Montagne**, **LED**
- **Rotation** pour les formes et les cercles, qui accélère sur les basses
- **Forme remplie** qui clignote sur les basses (Diamant, Hexagone, Triangle, Étoile)
- Les préréglages **passent à la ligne** : ils sont tous visibles d'un coup
- Crédit **« créé par Nexor »** dans l'app, l'installateur et les README

---

## v0.4.0 · Passage et import par lien

- **Choix du passage comme dans les stories Insta** : 15 / 30 / 60 / 90 s ou le son entier
  - le cadre se glisse sur la waveform du son
  - WAVR choisit automatiquement **le passage le plus intense**
  - la lecture tourne en boucle sur le passage choisi
  - petit **fondu audio** au début et à la fin de l'export
- **Import par lien YouTube et SoundCloud** (PC) : l'outil de téléchargement s'installe tout seul au premier usage
- **Installateur Windows et APK Android** compilés automatiquement par GitHub et publiés dans **Releases**
- **README** en anglais et en français, avec captures, GIF de démo et licence MIT

---

## v0.3.0 · Presets perso

- **Mes presets** : enregistrer, charger et supprimer tes propres réglages
- **Exporter / importer** tes presets en `.json`, pour les passer du PC au téléphone

---

## v0.2.0 · Fond façon Spotify Wrapped

- Nouveau fond **Ondes** : anneaux flous qui s'élargissent, avec un dégradé violet → vert → jaune et du grain
  - réglages : 3 couleurs, point de départ (centre, bas, haut), nombre d'ondes, déformation, écrasement, flou
- **Particules depuis le centre** : elles jaillissent au rythme des basses, avec un dégradé d'opacité vers les bords
- Nouveaux préréglages **Wrapped** et **Ondes** (l'ancien fond devient **Gradient flou**)
- Nom de l'app : **WAVR**

---

## v0.1.0 · Première version

- App **Rust (Tauri 2)** pour **Windows** et **Android**
- **Waveform** en 5 styles (Miroir, Barres, Ligne, Vague, Cercle) : couleur, dégradé, largeur, hauteur, position, épaisseur, nombre de barres, lueur, fluidité
- **Fond gradient animé** avec 3 couleurs, qui **bouge avec le son**, plus grain et vignette
- **Particules** réactives au son
- **Titre et artiste** sur la vidéo (lus automatiquement depuis le nom du fichier)
- **Export MP4** en 30 ou 60 fps, 720p ou 1080p, en 9:16, 1:1 ou 16:9
- **Mode Simple / Avancé** et **6 préréglages**
- Interface inspirée du **lecteur audio iOS** : fond flou aux couleurs de la vidéo, réglages façon app Réglages
