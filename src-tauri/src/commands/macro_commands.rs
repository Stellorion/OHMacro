//! Functions the frontend calls with invoke().
use crate::app_state::AppState;
use crate::macros::event::MacroEvent;
use crate::macros::service;

/// Start/stop Macro. Returns the new running state.
#[tauri::command]
pub fn toggle_play(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> bool {
    service::toggle_play(&app, &state)
}

/// Start/stop Record. Returns the new running state.
#[tauri::command]
pub fn toggle_record(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> bool {
    service::toggle_record(&app, &state, true)
}

/// Returns a copy of all recorded macro events.
#[tauri::command]
pub fn macro_events(state: tauri::State<'_, AppState>) -> Vec<MacroEvent> {
    service::macro_events(&state)
}

/// The user confirmed: discard the old macro and record.
#[tauri::command]
pub fn record_replace(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> bool {
    state.macro_state.macro_events.lock().unwrap().clear();
    service::toggle_record(&app, &state, true)
}

/// Saves edits made in the event list.
#[tauri::command]
pub fn set_events(app: tauri::AppHandle, state: tauri::State<'_, AppState>, events: Vec<MacroEvent>) {
    *state.macro_state.macro_events.lock().unwrap() = events;
    service::save(&app, &state);
}

