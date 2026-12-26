//! Treats a click with a tiny mouse wobble as a clean click.
use crate::macros::event::{EventKind, MacroEvent};

const MAX_PX: i32 = 4; // further than this is a real drag

/// Call with a ButtonUp before storing it. Removes the wobble moves before it,
/// snaps it to where the button went down and returns the delay it should have.
pub fn snap(events: &mut Vec<MacroEvent>, up: &mut EventKind, delay_ms: u64) -> u64 {
    let EventKind::ButtonUp { button, x, y } = up else { return delay_ms };
    let moves = events.iter().rev().take_while(|e| matches!(e.kind, EventKind::MouseMove { .. })).count();
    let start = events.len() - moves;
    let Some(EventKind::ButtonDown { button: pressed, x: dx, y: dy }) = events[..start].last().map(|e| &e.kind) else {
        return delay_ms;
    };
    let (dx, dy) = (*dx, *dy);
    let near = |x: i32, y: i32| (x - dx).abs() <= MAX_PX && (y - dy).abs() <= MAX_PX;
    let wobble_only = events[start..].iter().all(|e| matches!(e.kind, EventKind::MouseMove { x, y } if near(x, y)));
    if pressed != button || !near(*x, *y) || !wobble_only {
        return delay_ms;
    }
    (*x, *y) = (dx, dy);
    delay_ms + events.drain(start..).map(|e| e.delay_ms).sum::<u64>()
}
