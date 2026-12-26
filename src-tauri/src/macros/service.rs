//! What Play and Record do. Used by both the buttons and the hotkeys.
use crate::macros::player;
pub use crate::macros::storage::{save, save_settings};
use crate::macros::trim::trim;
use crate::{app_state::AppState, macros::event::MacroEvent};
use std::sync::atomic::Ordering;
use tauri::{AppHandle, Emitter, Manager};

/// Start/stop Macro. Returns the NEW running state.
pub fn toggle_play(app: &AppHandle, state: &AppState) -> bool {
    if state.macro_state.is_recording.load(Ordering::SeqCst) {
        return false;
    }
    let now_running = !state.macro_state.is_playing.fetch_xor(true, Ordering::SeqCst);
    if now_running {
        let options = state.settings.lock().unwrap().playback;
        player::play(state.macro_state.clone(), app.clone(), options);
    }
    now_running
}

/// Start/stop Record. Asks the UI first if a macro would be replaced.
pub fn toggle_record(app: &AppHandle, state: &AppState, from_ui: bool) -> bool {
    let flags = &state.macro_state;
    if flags.is_playing.load(Ordering::SeqCst) {
        return false;
    }
    if flags.is_recording.load(Ordering::SeqCst) {
        flags.is_recording.store(false, Ordering::SeqCst);
        trim(state, from_ui);
        save(app, state);
        return false;
    }
    let has_macro = !flags.macro_events.lock().unwrap().is_empty();
    if has_macro && state.settings.lock().unwrap().ask_before_replace {
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.show();
            let _ = window.unminimize();
            let _ = window.set_focus();
        }
        let _ = app.emit("confirm-replace", ());
        return false;
    }
    flags.macro_events.lock().unwrap().clear();
    flags.is_recording.store(true, Ordering::SeqCst);
    true
}

/// Returns a copy of all recorded macro events.
pub fn macro_events(state: &AppState) -> Vec<MacroEvent> {
    state.macro_state.macro_events.lock().unwrap().clone()
}
