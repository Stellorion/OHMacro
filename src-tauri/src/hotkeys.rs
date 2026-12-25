//! Registers the global Record and Play hotkeys.
use crate::{app_state::AppState, macros::service};
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

/// Replaces any registered hotkeys with the ones in the settings.
pub fn register(app: &AppHandle) -> Result<(), String> {
    let settings = app.state::<AppState>().settings.lock().unwrap().clone();
    if settings.record_hotkey.eq_ignore_ascii_case(&settings.play_hotkey) {
        return Err("Record and Play need different hotkeys.".into());
    }
    let shortcuts = app.global_shortcut();
    shortcuts.unregister_all().map_err(|e| e.to_string())?;

    shortcuts
        .on_shortcut(settings.record_hotkey.as_str(), |app, _, event| {
            if event.state == ShortcutState::Pressed {
                let recording = service::toggle_record(app, &app.state::<AppState>(), false);
                let _ = app.emit("recording-changed", recording);
            }
        })
        .map_err(|e| e.to_string())?;

    shortcuts
        .on_shortcut(settings.play_hotkey.as_str(), |app, _, event| {
            if event.state == ShortcutState::Pressed {
                let playing = service::toggle_play(app, &app.state::<AppState>());
                let _ = app.emit("playing-changed", playing);
            }
        })
        .map_err(|e| e.to_string())
}
