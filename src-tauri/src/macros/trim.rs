//! Removes the input that was only used to stop a recording.
use crate::app_state::AppState;
use crate::macros::event::EventKind;

/// Drops the input that was only used to stop recording.
pub fn trim(state: &AppState, from_ui: bool) {
    let modifiers = state.settings.lock().unwrap().record_modifiers();
    let mut events = state.macro_state.macro_events.lock().unwrap();
    if from_ui {
        // the click on the Stop button, and the path leading to it
        for is_part in [
            (|k| matches!(k, EventKind::ButtonUp { .. })) as fn(&EventKind) -> bool,
            |k| matches!(k, EventKind::ButtonDown { .. }),
        ] {
            if events.last().is_some_and(|e| is_part(&e.kind)) {
                events.pop();
            }
        }
        while events.last().is_some_and(|e| matches!(e.kind, EventKind::MouseMove { .. })) {
            events.pop();
        }
    } else {
        while events.last().is_some_and(
            |e| matches!(&e.kind, EventKind::KeyDown { key } if modifiers.contains(key)),
        ) {
            events.pop();
        }
    }
}

