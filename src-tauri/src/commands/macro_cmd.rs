use crate::app_state::AppState;
use crate::macros::service;

/// Start/stop Macro. Returns the new running state.
#[tauri::command]
pub fn toggle_macro(state: tauri::State<'_, AppState>) -> bool {
    service::toggle_macro(&state)
}

/// Start/stop Record. Returns the new running state.
#[tauri::command]
pub fn toggle_record(state: tauri::State<'_, AppState>) -> bool {
    service::toggle_record(&state)
}