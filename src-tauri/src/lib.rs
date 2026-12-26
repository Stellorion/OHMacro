//! App start-up: loads saved data, then sets up hotkeys, tray and commands.
mod app_state;
mod commands;
mod hotkeys;
mod indicator;
mod macros;
mod settings;
mod tray;

use crate::app_state::AppState;
use commands::registry::all_commands;
use tauri::{Manager, WindowEvent};
use tauri_plugin_window_state::StateFlags;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        // remembers the main window's size and position between launches
        .plugin(
            tauri_plugin_window_state::Builder::new()
                .with_state_flags(StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED)
                .with_denylist(&["indicator"])
                .build(),
        )
        .manage(AppState::default())
        .setup(|app| {
            let state = app.state::<AppState>();
            let dir = app.path().app_config_dir()?;
            let read = |name: &str| std::fs::read_to_string(dir.join(name)).unwrap_or_default();
            *state.settings.lock().unwrap() = settings::parse_settings(&read("settings.json"));
            *state.macro_state.macro_events.lock().unwrap() =
                serde_json::from_str(&read("macro.json")).unwrap_or_default();

            macros::listener::start(state.macro_state.clone());
            if let Err(error) = hotkeys::register(app.handle()) {
                eprintln!("Hotkeys not registered: {error}");
            }
            tray::create(app)?;
            indicator::create(app)?;
            Ok(())
        })
        // closing the window only hides it when "keep in tray" is on
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() != "main" {
                    return;
                }
                if window
                    .state::<AppState>()
                    .settings
                    .lock()
                    .unwrap()
                    .keep_in_tray
                {
                    api.prevent_close();
                    let _ = window.hide();
                } else {
                    // the hidden indicator window would otherwise keep the app running
                    window.app_handle().exit(0);
                }
            }
        })
        .invoke_handler(all_commands!())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
