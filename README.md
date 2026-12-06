<div align="center">

<img src="app-icon.png" width="112" alt="WAVR icon">

# WAVR

**Turn any track into a clean, shareable music visualizer video. On desktop and mobile.**

Audio-reactive waveforms · Wrapped-style animated backgrounds · Particles · MP4 export at 30/60 fps

<sub>Made by <b>Nexor</b></sub>

[![Release](https://img.shields.io/github/v/release/nexorprod/wavr?style=flat-square&color=fa2d48&label=download)](https://github.com/nexorprod/wavr/releases/latest)
![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20Android-111?style=flat-square)
![Rust](https://img.shields.io/badge/Rust-Tauri%202-b7410e?style=flat-square&logo=rust&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-555?style=flat-square)](LICENSE)

**English** · [Français](README.fr.md) · [Patch notes](CHANGELOG.md)

<br>

<img src="docs/screenshot-desktop.png" width="74%" alt="WAVR on desktop">&nbsp;&nbsp;<img src="docs/demo.gif" width="22%" alt="Exported video">

</div>

---

## ✦ Features

| | |
|---|---|
| 🎚️ **13 visualizers** | Mirror, Bars, Line, Wave, Mountain, LED, Circle, Round wave, Blob, Diamond, Hexagon, Triangle, Star. Custom color, gradient, size, rotation and glow |
| 🌀 **Backgrounds** | *Ripples* (Spotify Wrapped-style rings), *Soft gradient* (moving mesh) or *Solid*. Pick 3 colors |
| 🔊 **Audio-reactive** | Background, waveform and particles all follow the bass and energy of the track |
| ✨ **Particles** | Burst from the center on every kick, with an opacity fade toward the edges |
| ✂️ **Clip picker** | Choose a 15 / 30 / 60 / 90 s section like on Instagram stories. WAVR auto-picks the most intense part |
| 🔗 **Import from links** | Paste a YouTube or SoundCloud link (desktop) |
| 💾 **Presets** | 8 built-in looks, plus save, load, delete, export and import your own |
| 🎬 **MP4 export** | H.264 + AAC, 30 or 60 fps, 720p / 1080p, in 9:16, 1:1 or 16:9 |
| 🖼️ **Cover art** | Your cover in the center (round, square, diamond, hexagon), pulsing on the bass or spinning like a vinyl. Optional auto colors from the cover |
| 💥 **Drop effects** | Zoom, shake, flash, glitch and RGB split, triggered only by big bass hits |
| 🎞️ **Filters** | VHS, Film, Cinema bars, Kaleidoscope |
| 🌌 **More layers** | Second visualizer, hyperspace starfield, your own image or video as background |
| 🔁 **Seamless loops** | The end blends into the start (length, crossfade and curve adjustable). Great for Spotify Canvas |
| 🎬 **Intro / outro** | Animated title (fade, slide, typewriter) and fade to black |
| ⏱️ **Progress bar** | Player-style bar with timestamps |
| 🧊 **Transparent export** | WebM with alpha channel, ready for After Effects, Premiere or DaVinci |
| 📦 **Batch export** | All 3 formats at once, and a queue for several tracks |
| 📲 **TikTok / Reels guides** | Shows the zones covered by the app UI (preview only) |
| 💾 **Projects** | Save the track, clip and all settings to a `.wavr` file |
| ↩️ **Undo / redo** | Ctrl+Z / Ctrl+Y on every setting, plus a 🎲 *Surprise me* button |
| 📤 **Share** | Native share sheet on Android and Windows right after export |
| 📱 **iOS-inspired UI** | Simple mode for quick results, Advanced mode for full control |

## ⬇️ Download

Grab the latest build from **[Releases](https://github.com/nexorprod/wavr/releases/latest)**:

| Platform | File | How to install |
|---|---|---|
| **Windows** 10 / 11 | `Wavr_x.x.x_x64-setup.exe` | Run the installer |
| **Android** 8+ | `WAVR-android.apk` | Open the file on your phone and allow *install from unknown sources* |

> iOS and macOS builds are not available yet (they require Apple developer signing).

## 🚀 Quick start

1. **Import** a track: a local file (MP3, WAV, M4A, FLAC, OGG) or a YouTube / SoundCloud link.
2. Pick a **preset**, then tweak colors, waveform and background.
3. Choose a **clip** (or keep the whole track).
4. Select **format**, **fps** and **resolution**.
5. Hit **Export to MP4**.

<div align="center">
<img src="docs/screenshot-mobile.png" width="260" alt="WAVR on mobile">
</div>

## 🛠️ Build from source

### Requirements
- [Rust](https://rustup.rs) (stable)
- [Node.js](https://nodejs.org) 20+
- **Windows:** Visual Studio Build Tools with *Desktop development with C++*
- **Android:** Android Studio (SDK + NDK) and Java 17

> On Windows, `installer-outils.bat` installs everything in one go.

### Commands

```bash
npm install

npm run dev                 # run the desktop app
npm run build               # build the desktop installer

npx tauri android init      # first time only
npm run android             # build the Android APK
```

### CI
Every push to `main` builds Windows and Android on GitHub Actions and publishes the files to **Releases** ([`.github/workflows/build.yml`](.github/workflows/build.yml)).

## 🧩 How it works

```
┌──────────────────────── WebView (src/) ────────────────────────┐
│  Audio decode → FFT analysis (bands, bass, kick, energy)       │
│        ↓                                                       │
│  Canvas 2D renderer (background · particles · waveform · text) │
│        ↓                                                       │
│  WebCodecs (H.264 / AAC) → mp4-muxer → MP4 byte stream         │
└───────────────────────────────┬────────────────────────────────┘
                                │ Tauri IPC
┌──────────────────────── Rust (src-tauri/) ──────────────────────┐
│  Save dialog · streamed file writing · yt-dlp link import       │
└─────────────────────────────────────────────────────────────────┘
```

- The **live preview and the export use the same renderer**, so what you see is exactly what you get.
- Export is **offline and frame-accurate**: each frame is rendered at a fixed time step, not in real time. A 60 fps video is always smooth, even on a slow machine.
- The video is **streamed to disk** in 4 MB chunks, so long tracks don't fill up memory, even on phones.

### Project structure

```
wavr/
├── src/                  # UI + rendering engine
│   ├── index.html
│   ├── style.css         # iOS-inspired design
│   ├── app.js            # analysis, renderer, presets, clip picker, export
│   └── mp4-muxer.js      # MP4 container (vendored)
├── src-tauri/            # Rust app
│   ├── src/lib.rs        # file saving, link import
│   └── tauri.conf.json
├── docs/                 # README images
└── .github/workflows/    # automated builds
```

## 🗺️ Roadmap

- [x] Cover art, filters, loops, transparent export
- [ ] Link import on Android
- [ ] Synced lyrics (.lrc)
- [ ] Lightweight signed Android release
- [ ] macOS and iOS builds

## ⚖️ Legal

Link import uses [yt-dlp](https://github.com/yt-dlp/yt-dlp). Only use it with content you own or have the rights to. Spotify is not supported, because its audio is DRM-protected.

## 📄 License

[MIT](LICENSE) © Nexor ([@nexorprod](https://github.com/nexorprod))
