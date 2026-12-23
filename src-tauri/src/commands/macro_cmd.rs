use crate::app_state::AppState;
use crate::macros::event::MacroEvent;
use crate::macros::service;

/// Start/stop Macro. Returns the new running state.
#[tauri::command]
pub fn toggle_macro(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> bool {
    service::toggle_macro(&app, &state)
}

/// Start/stop Record. Returns the new running state.
#[tauri::command]
pub fn toggle_record(state: tauri::State<'_, AppState>) -> bool {
    service::toggle_record(&state)
}

/// Returns a copy of all recorded macro events.
#[tauri::command]
pub fn macro_events(state: tauri::State<'_, AppState>) -> Vec<MacroEvent> {
    service::macro_events(&state)
}
