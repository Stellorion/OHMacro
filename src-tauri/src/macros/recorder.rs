//! Adds one captured event to the macro.
use crate::macros::event::{EventKind, MacroEvent};
use crate::macros::state::MacroState;
use std::sync::atomic::Ordering;

/// A mouse that rests this long (ms) counts as stopped.
const STOP_MS: u64 = 200;

pub fn add(state: &MacroState, kind: EventKind, delay_ms: u64) {
    let mut events = state.macro_events.lock().unwrap();
    let is_move = |e: &MacroEvent| matches!(e.kind, EventKind::MouseMove { .. });

    // "Stops only": while the mouse keeps moving, overwrite the latest point.
    // The first point of a movement and the point where it stops survive.
    let still_moving = matches!(kind, EventKind::MouseMove { .. })
        && delay_ms < STOP_MS
        && events.len() >= 2
        && events[events.len() - 2..].iter().all(is_move);

    if state.stops_only.load(Ordering::SeqCst) && still_moving {
        let last = events.last_mut().unwrap();
        last.kind = kind;
        last.delay_ms += delay_ms; // keep the total travel time
        return;
    }
    events.push(MacroEvent { enabled: true, delay_ms, kind });
}
