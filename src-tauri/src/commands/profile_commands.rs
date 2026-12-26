//! A profile is one JSON file holding the settings and the recorded events.
//! These commands are async so the dialogs do not freeze the window.
use crate::commands::settings_commands::set_settings;
use crate::macros::{event::MacroEvent, service};
use crate::{app_state::AppState, settings::Settings};
use std::sync::atomic::Ordering;
use tauri::Emitter;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons};

/// Asks where to save the profile. Returns a message for the user.
#[tauri::command]
pub async fn export_profile(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> Result<String, String> {
    let dialog = app.dialog().file().add_filter("Profile", &["json"]).set_file_name(format!("{}.json", state.settings.lock().unwrap().profile_name));
    let Some(file) = dialog.blocking_save_file() else {
        return Ok(String::new()); // cancelled
    };
    let path = file.into_path().map_err(|e| e.to_string())?;
    // the file's name becomes the profile's title
    if let Some(name) = path.file_stem() {
        state.settings.lock().unwrap().profile_name = name.to_string_lossy().into_owned();
        service::save_settings(&app, &state);
    }
    let mut profile = serde_json::to_value(&*state.settings.lock().unwrap()).map_err(|e| e.to_string())?;
    profile["events"] = serde_json::to_value(service::macro_events(&state)).map_err(|e| e.to_string())?;
    std::fs::write(&path, profile.to_string()).map_err(|e| e.to_string())?;
    Ok("Profile exported.".to_string())
}

/// Asks for a profile file and applies its settings and events.
#[tauri::command]
pub async fn import_profile(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> Result<String, String> {
    let Some(file) = app.dialog().file().add_filter("Profile", &["json"]).blocking_pick_file() else {
        return Ok(String::new()); // cancelled
    };
    let path = file.into_path().map_err(|e| e.to_string())?;
    let text = std::fs::read_to_string(&path).map_err(|e| e.to_string())?;

    // read everything first, so a bad file changes nothing
    let invalid = || "That file is not an OHMacro profile.".to_string();
    let mut value: serde_json::Value = serde_json::from_str(&text).map_err(|_| invalid())?;
    if value.get("record_hotkey").is_none() {
        return Err(invalid());
    }
    // older profiles have no events: keep the current macro then
    let events: Option<Vec<MacroEvent>> = match value.get_mut("events") {
        Some(list) => Some(serde_json::from_value(list.take()).map_err(|_| invalid())?),
        None => None,
    };
    let mut settings: Settings = serde_json::from_value(value).map_err(|_| invalid())?;

    if let Some(name) = path.file_stem() {
        settings.profile_name = name.to_string_lossy().into_owned();
    }

    let has_macro = !state.macro_state.macro_events.lock().unwrap().is_empty();
    if events.is_some() && has_macro {
        let buttons = MessageDialogButtons::OkCancelCustom("Replace".into(), "Keep macro".into());
        let question = app.dialog().message("Importing will replace your current macro.").buttons(buttons);
        if !question.blocking_show() {
            return Ok(String::new());
        }
    }
    let macros = &state.macro_state;
    if macros.is_playing.load(Ordering::SeqCst) || macros.is_recording.load(Ordering::SeqCst) {
        return Err("Stop playing or recording before importing.".to_string());
    }

    set_settings(app.clone(), state.clone(), settings)?;
    if let Some(events) = events {
        *state.macro_state.macro_events.lock().unwrap() = events;
        service::save(&app, &state);
        let _ = app.emit("macro-changed", ());
    }
    Ok("Profile imported.".to_string())
}
