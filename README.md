# Wavr — vidéos visualizer pour tes sons

App Rust (Tauri 2) pour **Windows** et **Android**.
Waveform, fond gradient animé façon Wrapped, particules, réaction au son, export **MP4 30/60 fps**.

## Le plus simple : laisser GitHub compiler pour toi
1. Crée un dépôt sur github.com et envoie-y ce dossier (GitHub Desktop marche très bien).
2. Onglet **Actions** → **Build Wavr** → attends ~15 min.
3. En bas de la page du build : télécharge **Wavr-Windows** (installateur .exe) et **Wavr-Android** (.apk à installer sur ton tel).

## Compiler sur ton PC (Windows)
À installer une seule fois :
- Rust : https://rustup.rs
- Node.js (LTS) : https://nodejs.org
- "Build Tools for Visual Studio" avec l'option **Développement Desktop en C++**

Ou double-clique sur `installer-outils.bat` (installe tout d'un coup), puis redémarre le PC.

Ensuite :
- `lancer-pc.bat` → ouvre l'app pour la tester
- `creer-installateur-pc.bat` → crée l'installateur .exe

## Organisation du code
- `src/` : l'interface et le moteur de rendu (HTML / CSS / JS)
  - `app.js` : waveform, fond, particules, analyse du son (FFT), export MP4
- `src-tauri/` : la partie Rust (fenêtre de l'app + écriture du fichier vidéo)

## Où vont les vidéos ?
- PC : là où tu choisis dans la fenêtre "Enregistrer sous".
- Android : dossier `Movies/Wavr` (ou `Download/Wavr`).
