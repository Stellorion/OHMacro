//! Removes the input that was only used to stop a recording.
use crate::app_state::AppState;
use crate::macros::event::EventKind;

/// Drops the input that was only used to stop recording.
pub fn trim(state: &AppState, from_ui: bool) {
    let modifiers = state.settings.lock().unwrap().record_modifiers();
    let mut events = state.macro_state.macro_events.lock().unwrap();
    if from_ui {
        // remove only the click on the Stop button; the movement before it stays
        let is_move = |e: &&crate::macros::event::MacroEvent| matches!(e.kind, EventKind::MouseMove { .. });
        let after_click = events.iter().rev().take_while(is_move).count();
        let end = events.len() - after_click;
        if end > 0 && matches!(events[end - 1].kind, EventKind::ButtonUp { .. }) {
            events.truncate(end - 1);
            if events.last().is_some_and(|e| matches!(e.kind, EventKind::ButtonDown { .. })) {
                events.pop();
            }
        }
    } else {
        while events.last().is_some_and(
            |e| matches!(&e.kind, EventKind::KeyDown { key } if modifiers.contains(key)),
        ) {
            events.pop();
        }
    }
}

