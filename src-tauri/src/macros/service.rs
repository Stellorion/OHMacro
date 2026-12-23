use crate::macros::player;
use crate::{app_state::AppState, macros::event::MacroEvent};
use std::sync::atomic::Ordering;
use tauri::AppHandle;

/// Start/stop Macro. Returns the NEW running state.
pub fn toggle_macro(app: &AppHandle, state: &AppState) -> bool {
    let now_running = !state.macro_cmd.is_running.fetch_xor(true, Ordering::SeqCst);
    if now_running {
        player::play(state.macro_cmd.clone(), app.clone());
    }
    now_running
}

/// Removes every recorded event.
pub fn clear_macro_events(state: &AppState) {
    state.macro_cmd.macro_events.lock().unwrap().clear();
}

/// Start/stop Record. Returns the running state.
pub fn toggle_record(state: &AppState) -> bool {
    let now_recording = !state
        .macro_cmd
        .is_recording
        .fetch_xor(true, Ordering::SeqCst);
    if now_recording {
        clear_macro_events(state);
    }
    now_recording
}

/// Returns a copy of all recorded macro events.
pub fn macro_events(state: &AppState) -> Vec<MacroEvent> {
    state.macro_cmd.macro_events.lock().unwrap().clone()
}
