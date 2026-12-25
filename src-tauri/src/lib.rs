// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod app_state;
mod commands;
mod macros;

use commands::registry::all_commands;
use tauri::Emitter;
use tauri::Manager;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

use crate::{app_state::AppState, macros::service};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = app_state::AppState::default();
    macros::listener::start(state.macro_cmd.clone());

    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            app.global_shortcut()
                .on_shortcut("ctrl+F10", |app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        let state = app.state::<AppState>();
                        let handle = app.app_handle();
                        let playing = service::toggle_macro(handle, &state);
                        if let Err(error) = app.emit("playing-changed", playing) {
                            eprintln!("Failed to emit playing-changed event: {}", error);
                        }

                        println!("playing={}", playing)
                    }
                })?;
            app.global_shortcut()
                .on_shortcut("ctrl+F9", |app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        let state = app.state::<AppState>();
                        let recording = service::toggle_record(&state);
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
