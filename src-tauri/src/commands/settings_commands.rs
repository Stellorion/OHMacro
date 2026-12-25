//! Reading, changing the settings.
use crate::{app_state::AppState, hotkeys, macros::service, settings::Settings};
use tauri_plugin_global_shortcut::GlobalShortcutExt;

#[tauri::command]
pub fn get_settings(state: tauri::State<'_, AppState>) -> Settings {
    state.settings.lock().unwrap().clone()
}

/// Applies new settings. Keeps the old ones if a hotkey cannot be registered.
#[tauri::command]
pub fn set_settings(app: tauri::AppHandle, state: tauri::State<'_, AppState>, settings: Settings) -> Result<(), String> {
    let old = std::mem::replace(&mut *state.settings.lock().unwrap(), settings.clone());
    if old.record_hotkey != settings.record_hotkey || old.play_hotkey != settings.play_hotkey {
        if let Err(error) = hotkeys::register(&app) {
            *state.settings.lock().unwrap() = old;
            let _ = hotkeys::register(&app);
            return Err(error);
        }
    }
    service::save_settings(&app, &state);
    Ok(())
}


/// Turns the global hotkeys off while the user is choosing new ones.
#[tauri::command]
pub fn pause_hotkeys(app: tauri::AppHandle, paused: bool) -> Result<(), String> {
    if paused {
        app.global_shortcut().unregister_all().map_err(|e| e.to_string())
    } else {
        hotkeys::register(&app)
    }
}
