// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod app_state;
mod commands;
mod macros;

use commands::registry::all_commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = app_state::AppState::default();
    macros::listener::start(state.macro_cmd.clone());

    tauri::Builder::default()
        .manage(state)
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(all_commands!())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
