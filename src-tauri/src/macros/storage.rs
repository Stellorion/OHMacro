//! Saving to disk, so nothing is lost when the app closes.
use crate::app_state::AppState;
use serde::Serialize;
use std::{fs, io, io::Write};
use tauri::{AppHandle, Manager};

/// Streams `value` into a temporary file, then swaps it in.
/// A crash halfway through cannot damage the previous save.
fn write_json(app: &AppHandle, name: &str, value: &impl Serialize) {
    let Ok(dir) = app.path().app_config_dir() else { return };
    let result = (|| -> io::Result<()> {
        fs::create_dir_all(&dir)?;
        let temp = dir.join(format!("{name}.tmp"));
        let mut file = io::BufWriter::new(fs::File::create(&temp)?);
        serde_json::to_writer(&mut file, value)?;
        file.flush()?;
        drop(file);
        fs::rename(&temp, dir.join(name))
    })();
    if let Err(error) = result {
        eprintln!("Could not save {name}: {error}");
    }
}

/// Small file: hotkeys and options.
pub fn save_settings(app: &AppHandle, state: &AppState) {
    write_json(app, "settings.json", &*state.settings.lock().unwrap());
}

/// Large file: the recorded events.
pub fn save(app: &AppHandle, state: &AppState) {
    write_json(app, "macro.json", &*state.macro_state.macro_events.lock().unwrap());
}
