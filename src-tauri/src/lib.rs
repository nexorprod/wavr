//! Partie Rust de Wavr.
//! L'interface (HTML/JS) dessine et encode la vidéo ; Rust s'occupe
//! d'écrire le fichier MP4 sur le disque (PC et Android).

use base64::Engine;
use std::fs::{self, OpenOptions};
use std::io::{Seek, SeekFrom, Write};
use std::path::PathBuf;
use tauri::AppHandle;

/// Demande où enregistrer la vidéo.
/// - PC : fenêtre "Enregistrer sous…"
/// - Android : dossier Movies/Wavr (ou Download/Wavr si Movies est refusé)
#[tauri::command]
async fn pick_save_path(
    app: AppHandle,
    suggested: String,
    kind: Option<String>,
) -> Result<Option<String>, String> {
    let k = kind.unwrap_or_default();
    let is_json = k == "json" || k == "wavr";
    let _ = is_json;
    let (filter_name, ext) = match k.as_str() {
        "json" => ("Presets WAVR", "json"),
        "wavr" => ("Projet WAVR", "wavr"),
        "webm" => ("Vidéo WebM (transparente)", "webm"),
        _ => ("Vidéo MP4", "mp4"),
    };
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        let picked = app
            .dialog()
            .file()
            .add_filter(filter_name, &[ext])
            .set_file_name(&suggested)
            .blocking_save_file();
        return match picked {
            Some(p) => {
                let mut path = p.into_path().map_err(|e| e.to_string())?;
                if path.extension().is_none() {
                    path.set_extension(ext);
                }
                Ok(Some(path.to_string_lossy().into_owned()))
            }
            None => Ok(None), // l'utilisateur a annulé
        };
    }

    #[cfg(mobile)]
    {
        use tauri::Manager;
        let _ = (filter_name, ext);
        let mut dirs: Vec<PathBuf> = Vec::new();
        if !is_json {
            dirs.push(PathBuf::from("/storage/emulated/0/Movies/Wavr"));
        }
        dirs.push(PathBuf::from("/storage/emulated/0/Download/Wavr"));
        if let Ok(d) = app.path().app_data_dir() {
            dirs.push(d.join("videos"));
        }
        for dir in dirs {
            if fs::create_dir_all(&dir).is_err() {
                continue;
            }
            let path = unique_path(&dir, &suggested);
            // test d'écriture
            if fs::write(&path, b"").is_ok() {
                return Ok(Some(path.to_string_lossy().into_owned()));
            }
        }
        Err("Impossible de trouver un dossier où enregistrer la vidéo".into())
    }
}

/// Choisit un dossier (export de plusieurs vidéos d'un coup).
#[tauri::command]
async fn pick_folder(app: AppHandle) -> Result<Option<String>, String> {
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        return match app.dialog().file().blocking_pick_folder() {
            Some(p) => Ok(Some(p.into_path().map_err(|e| e.to_string())?.to_string_lossy().into_owned())),
            None => Ok(None),
        };
    }
    #[cfg(mobile)]
    {
        use tauri::Manager;
        let mut dirs = vec![
            PathBuf::from("/storage/emulated/0/Movies/Wavr"),
            PathBuf::from("/storage/emulated/0/Download/Wavr"),
        ];
        if let Ok(d) = app.path().app_data_dir() {
            dirs.push(d.join("videos"));
        }
        for dir in dirs {
            if fs::create_dir_all(&dir).is_ok() && fs::write(dir.join(".wavr-test"), b"").is_ok() {
                let _ = fs::remove_file(dir.join(".wavr-test"));
                return Ok(Some(dir.to_string_lossy().into_owned()));
            }
        }
        Err("Impossible de trouver un dossier où enregistrer".into())
    }
}

/// Ouvre l'explorateur de fichiers sur la vidéo exportée (PC).
#[tauri::command]
fn reveal(path: String) -> Result<(), String> {
    use std::process::Command;
    #[cfg(target_os = "windows")]
    let r = Command::new("explorer").arg(format!("/select,{path}")).spawn();
    #[cfg(target_os = "macos")]
    let r = Command::new("open").args(["-R", &path]).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let r = Command::new("xdg-open")
        .arg(std::path::Path::new(&path).parent().map(|p| p.to_path_buf()).unwrap_or_default())
        .spawn();
    r.map(|_| ()).map_err(|e| e.to_string())
}

/// Chemin libre dans un dossier ("son.mp4" -> "son (2).mp4" si besoin).
#[tauri::command]
fn free_path(dir: String, name: String) -> String {
    unique_path(&PathBuf::from(dir), &name).to_string_lossy().into_owned()
}

/// Évite d'écraser une vidéo existante : "son.mp4" -> "son (2).mp4"
fn unique_path(dir: &PathBuf, name: &str) -> PathBuf {
    let first = dir.join(name);
    if !first.exists() {
        return first;
    }
    let (stem, ext) = match name.rsplit_once('.') {
        Some((s, e)) => (s.to_string(), format!(".{e}")),
        None => (name.to_string(), String::new()),
    };
    (2..10_000)
        .map(|i| dir.join(format!("{stem} ({i}){ext}")))
        .find(|p| !p.exists())
        .unwrap_or(first)
}

/// Crée (ou vide) le fichier de sortie.
#[tauri::command]
fn begin_file(path: String) -> Result<(), String> {
    fs::File::create(&path).map(|_| ()).map_err(|e| e.to_string())
}

/// Écrit un morceau de vidéo (envoyé en base64) à la position donnée.
#[tauri::command]
fn write_chunk(path: String, pos: u64, data: String) -> Result<(), String> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(data)
        .map_err(|e| e.to_string())?;
    let mut f = OpenOptions::new()
        .write(true)
        .open(&path)
        .map_err(|e| e.to_string())?;
    f.seek(SeekFrom::Start(pos)).map_err(|e| e.to_string())?;
    f.write_all(&bytes).map_err(|e| e.to_string())
}

/// Termine l'écriture (force l'enregistrement sur le disque).
#[tauri::command]
fn finish_file(path: String) -> Result<(), String> {
    let f = OpenOptions::new()
        .write(true)
        .open(&path)
        .map_err(|e| e.to_string())?;
    f.sync_all().map_err(|e| e.to_string())
}

/// Supprime un fichier incomplet (export annulé).
#[tauri::command]
fn delete_file(path: String) -> Result<(), String> {
    fs::remove_file(&path).map_err(|e| e.to_string())
}

#[derive(serde::Serialize)]
struct Downloaded {
    path: String,
    name: String,
}

/// Télécharge l'audio d'un lien YouTube / SoundCloud avec yt-dlp (PC seulement).
/// yt-dlp est téléchargé automatiquement la première fois.
#[tauri::command]
async fn download_audio(app: AppHandle, url: String) -> Result<Downloaded, String> {
    #[cfg(mobile)]
    {
        let _ = (app, url);
        return Err("L'import par lien est disponible seulement sur PC pour l'instant.".into());
    }
    #[cfg(desktop)]
    {
        use tauri::Manager;
        let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
        tauri::async_runtime::spawn_blocking(move || desktop_download(dir, url))
            .await
            .map_err(|e| e.to_string())?
    }
}

#[cfg(desktop)]
fn hidden(cmd: &mut std::process::Command) {
    // évite qu'une fenêtre de console noire s'ouvre sur Windows
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    let _ = cmd;
}

#[cfg(desktop)]
fn desktop_download(dir: PathBuf, url: String) -> Result<Downloaded, String> {
    use std::process::Command;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let exe = dir.join(if cfg!(windows) { "yt-dlp.exe" } else { "yt-dlp" });

    // 1) installer yt-dlp si besoin
    if !exe.exists() {
        let src = if cfg!(windows) {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe"
        } else if cfg!(target_os = "macos") {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos"
        } else {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux"
        };
        let tmp = dir.join("yt-dlp.part");
        let mut c = Command::new("curl");
        c.args(["-L", "--fail", "-s", "-o"]).arg(&tmp).arg(src);
        hidden(&mut c);
        let ok = c.status().map(|s| s.success()).unwrap_or(false);
        if !ok {
            return Err("Impossible d'installer l'outil de téléchargement (vérifie ta connexion).".into());
        }
        fs::rename(&tmp, &exe).map_err(|e| e.to_string())?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = fs::set_permissions(&exe, fs::Permissions::from_mode(0o755));
        }
    }

    // 2) télécharger l'audio
    let out_dir = dir.join("downloads");
    fs::create_dir_all(&out_dir).map_err(|e| e.to_string())?;
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let template = out_dir.join(format!("son-{stamp}.%(ext)s"));

    let run = || {
        let mut c = Command::new(&exe);
        c.args([
            "--no-playlist",
            "--no-progress",
            "--encoding",
            "utf-8",
            "-f",
            "bestaudio[ext=m4a]/bestaudio[ext=mp3]/bestaudio[acodec=opus]/bestaudio/best",
            "--print",
            "after_move:filepath",
            "--print",
            "after_move:%(uploader)s - %(title)s",
            "-o",
        ])
        .arg(&template)
        .arg(&url);
        hidden(&mut c);
        c.output()
    };

    let mut out = run().map_err(|e| e.to_string())?;
    if !out.status.success() {
        // yt-dlp est peut-être trop vieux : mise à jour puis nouvel essai
        let mut up = Command::new(&exe);
        up.arg("-U");
        hidden(&mut up);
        let _ = up.status();
        out = run().map_err(|e| e.to_string())?;
    }
    if !out.status.success() {
        let err = String::from_utf8_lossy(&out.stderr);
        let last = err.lines().filter(|l| !l.trim().is_empty()).last().unwrap_or("erreur inconnue");
        return Err(format!("Téléchargement impossible : {last}"));
    }
    let stdout = String::from_utf8_lossy(&out.stdout);
    let lines: Vec<&str> = stdout.lines().map(|l| l.trim()).filter(|l| !l.is_empty()).collect();
    let path = lines.first().ok_or("Aucun fichier reçu")?.to_string();
    let title = lines.get(1).map(|s| s.to_string()).unwrap_or_else(|| "son".into());
    let ext = std::path::Path::new(&path)
        .extension()
        .map(|e| e.to_string_lossy().into_owned())
        .unwrap_or_else(|| "m4a".into());
    let clean: String = title.chars().filter(|c| !"\\/:*?\"<>|".contains(*c)).collect();
    Ok(Downloaded { path, name: format!("{clean}.{ext}") })
}

/// Lit un fichier et le renvoie en base64 (pour l'audio téléchargé).
#[tauri::command]
fn read_file_b64(path: String) -> Result<String, String> {
    let bytes = fs::read(&path).map_err(|e| e.to_string())?;
    Ok(base64::engine::general_purpose::STANDARD.encode(bytes))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_dialog::init());
    #[cfg(target_os = "android")]
    let builder = builder.plugin(tauri_plugin_sharekit::init());
    builder
        .invoke_handler(tauri::generate_handler![
            pick_save_path,
            pick_folder,
            free_path,
            reveal,
            begin_file,
            write_chunk,
            finish_file,
            delete_file,
            download_audio,
            read_file_b64
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Wavr");
}
