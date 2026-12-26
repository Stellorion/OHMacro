//! Adds one captured event to the macro, following the recording options.
use crate::macros::event::{EventKind, MacroEvent};
use crate::macros::state::MacroState;
use crate::macros::wobble;

/// A mouse that rests this long (ms) counts as stopped.
const STOP_MS: u64 = 200;
/// Delay used when "capture real delays" is off.
const FLAT_MS: u64 = 80;

/// Returns false if the options say to ignore this kind of event.
pub fn add(state: &MacroState, mut kind: EventKind, delay_ms: u64) -> bool {
    let options = state.settings.lock().unwrap();
    let wanted = match kind {
        EventKind::MouseMove { .. } => options.capture_moves,
        EventKind::KeyDown { .. } | EventKind::KeyUp { .. } => options.capture_keys,
        _ => options.capture_clicks,
    };
    if !wanted {
        return false;
    }

    let mut events = state.macro_events.lock().unwrap();
    let is_move = |e: &MacroEvent| matches!(e.kind, EventKind::MouseMove { .. });
    // "Stops only": while the mouse keeps moving, overwrite the latest point.
    let still_moving = matches!(kind, EventKind::MouseMove { .. })
        && delay_ms < STOP_MS
        && events.len() >= 2
        && events[events.len() - 2..].iter().all(is_move);

    if options.stops_only && still_moving {
        let last = events.last_mut().unwrap();
        last.kind = kind;
        if options.real_delays {
            last.delay_ms += delay_ms; // keep the total travel time
        }
        return true;
    }
    let delay_ms = match (options.real_delays, events.is_empty()) {
        (true, _) => delay_ms,
        (false, true) => 0,
        (false, false) => FLAT_MS,
    };
    let delay_ms = wobble::snap(&mut events, &mut kind, delay_ms);
    events.push(MacroEvent { enabled: true, delay_ms, kind });
    true
}
