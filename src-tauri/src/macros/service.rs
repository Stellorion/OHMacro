use crate::app_state::AppState;
use std::sync::atomic::Ordering;

/// Start/stop. Returns the NEW running state.
pub fn toggle_macro(state: &AppState) -> bool {
    !state.macro_cmd.is_running.fetch_xor(true, Ordering::SeqCst)
}

pub fn toggle_record(state: &AppState) -> bool {
    !state.macro_cmd.is_recording.fetch_xor(true, Ordering::SeqCst)
}
