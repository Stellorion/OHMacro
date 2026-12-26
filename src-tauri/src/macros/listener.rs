//! Watches mouse and keyboard and stores events while recording.
use crate::macros::event::{EventKind, MouseButton};
use crate::macros::recorder;
use crate::macros::state::MacroState;
use rdev::{Event, EventType, listen};
use std::collections::HashSet;
use std::sync::atomic::Ordering;
use std::time::{Duration, Instant};


fn convert_button(button: rdev::Button) -> Option<MouseButton> {
    match button {
        rdev::Button::Left => Some(MouseButton::Left),
        rdev::Button::Middle => Some(MouseButton::Middle),
        rdev::Button::Right => Some(MouseButton::Right),
        rdev::Button::Unknown(_) => None,
    }
}

pub fn start(state: MacroState) {
    std::thread::spawn(move || {
        let mut last_pos = (0, 0);
        let mut last_time: Option<Instant> = None;
        let mut held: HashSet<rdev::Key> = HashSet::new();

        // every key currently down, tracked even while not recording
        let mut down: HashSet<rdev::Key> = HashSet::new();

        let result = listen(move |event: Event| {
            // 1. always track the mouse position, even when not recording
            if let EventType::MouseMove { x, y } = event.event_type {
                last_pos = (x as i32, y as i32);
            }

            match event.event_type {
                EventType::KeyPress(key) => { down.insert(key); }
                EventType::KeyRelease(key) => { down.remove(&key); }
                _ => {}
            }

            // 2. the gate
            if !state.is_recording.load(Ordering::SeqCst) {
                last_time = None;
                held.clear();
                return;
            }

            // 3. convert the rdev event into your EventKind
            let kind = match event.event_type {
                EventType::MouseMove { x, y } => Some(EventKind::MouseMove {
                    x: x as i32,
                    y: y as i32,
                }),
                EventType::KeyPress(key) => {
                    if state.settings.lock().unwrap().is_hotkey(key, &down) {
                        return;
                    }

                    if held.insert(key) {
                        Some(EventKind::KeyDown { key })
                    } else {
                        None
                    }
                }
                EventType::KeyRelease(key) => {
                    // a release is only kept if its press was
                    if held.remove(&key) {
                        Some(EventKind::KeyUp { key })
                    } else {
                        None
                    }
                }
                EventType::ButtonPress(b) => {
                    convert_button(b).map(|button| EventKind::ButtonDown {
                        button,
                        x: last_pos.0,
                        y: last_pos.1,
                    })
                }
                EventType::ButtonRelease(b) => {
                    convert_button(b).map(|button| EventKind::ButtonUp {
                        button,
                        x: last_pos.0,
                        y: last_pos.1,
                    })
                }
                EventType::Wheel { delta_y, .. } => i32::try_from(delta_y)
                    .ok()
                    .map(|delta| EventKind::Scroll { delta, x: Some(last_pos.0), y: Some(last_pos.1) }),
            };
            let Some(kind) = kind else { return };

            // 4. compute delay_ms from last_time (after the line above)
            let now = Instant::now();
            let delay_ms = last_time
                .map(|t| now.duration_since(t).as_millis() as u64)
                .unwrap_or(0);
            // 5. store it. Ignored events do not reset the clock,
            // and whole milliseconds are added so fractions are not lost.
            if recorder::add(&state, kind, delay_ms) {
                last_time = Some(last_time.map_or(now, |t| t + Duration::from_millis(delay_ms)));
            }
        });

        if let Err(error) = result {
            eprintln!("Listener error: {:?}", error);
        }
    });
}
