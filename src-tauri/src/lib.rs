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
    let is_json = kind.as_deref() == Some("json");
    let (filter_name, ext) = if is_json { ("Presets WAVR", "json") } else { ("Vidéo MP4", "mp4") };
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

/// Évite d'écraser une vidéo existante : "son.mp4" -> "son (2).mp4"
#[allow(dead_code)]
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            pick_save_path,
            begin_file,
            write_chunk,
            finish_file,
            delete_file
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Wavr");
}
