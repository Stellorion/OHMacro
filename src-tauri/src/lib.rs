//! App start-up: loads saved data, registers hotkeys and commands.
// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod app_state;
mod commands;
mod macros;
mod settings;

use commands::registry::all_commands;
use tauri::Emitter;
use tauri::Manager;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

use crate::{app_state::AppState, macros::service};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = app_state::AppState::default();

    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let state = app.state::<AppState>();
            let dir = app.path().app_config_dir()?;
            let read = |name: &str| std::fs::read_to_string(dir.join(name)).unwrap_or_default();
            let settings = settings::parse_settings(&read("settings.json"));
            *state.macro_state.macro_events.lock().unwrap() =
                serde_json::from_str(&read("macro.json")).unwrap_or_default();
            macros::listener::start(state.macro_state.clone(), settings.hotkey_keys());
            state.macro_state.stops_only.store(settings.stops_only, std::sync::atomic::Ordering::SeqCst);
            *state.settings.lock().unwrap() = settings.clone();

            app.global_shortcut()
                .on_shortcut(settings.play_hotkey.as_str(), |app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        let state = app.state::<AppState>();
                        let handle = app.app_handle();
                        let playing = service::toggle_play(handle, &state);
                        if let Err(error) = app.emit("playing-changed", playing) {
                            eprintln!("Failed to emit playing-changed event: {}", error);
                        }

                        println!("playing={}", playing)
                    }
                })?;
            app.global_shortcut()
                .on_shortcut(settings.record_hotkey.as_str(), |app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        let state = app.state::<AppState>();
                        let recording = service::toggle_record(app, &state, false);
                        if let Err(error) = app.emit("recording-changed", recording) {
                            eprintln!("Failed to emit recording-changed event: {}", error);
                        }

                        println!("recording={}", recording);
                    }
                })?;
            Ok(())
        })
        .manage(state)
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(all_commands!())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
