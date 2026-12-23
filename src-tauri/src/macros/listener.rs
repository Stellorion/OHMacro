use crate::macros::event::{EventKind, MacroEvent, MouseButton};
use crate::macros::state::MacroState;
use rdev::{Event, EventType, listen};
use std::collections::HashSet;
use std::sync::atomic::Ordering;
use std::time::{Duration, Instant};

const MOVE_INTERVAL: Duration = Duration::from_millis(30);
const HOTKEY_KEYS: [rdev::Key; 2] = [rdev::Key::F9, rdev::Key::F10];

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
        let mut last_move: Option<Instant> = None;
        let mut held: HashSet<rdev::Key> = HashSet::new();

        let result = listen(move |event: Event| {
            // 1. always track the mouse position, even when not recording
            if let EventType::MouseMove { x, y } = event.event_type {
                last_pos = (x as i32, y as i32);
            }

            // 2. the gate
            if !state.is_recording.load(Ordering::SeqCst) {
                last_time = None;
                last_move = None;
                held.clear();
                return;
            }

            // 3. convert the rdev event into your EventKind
            let kind = match event.event_type {
                EventType::MouseMove { x, y } => {
                    let due = last_move.map_or(true, |t| t.elapsed() >= MOVE_INTERVAL);
                    if due {
                        last_move = Some(Instant::now());
                        Some(EventKind::MouseMove {
                            x: x as i32,
                            y: y as i32,
                        })
                    } else {
                        None
                    }
                }
                EventType::KeyPress(key) => {
                    if HOTKEY_KEYS.contains(&key) {
                        return;
                    }

                    if held.insert(key) {
                        Some(EventKind::KeyDown { key })
                    } else {
                        None
                    }
                }
                EventType::KeyRelease(key) => {
                    if HOTKEY_KEYS.contains(&key) {
                        return;
                    }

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
                    .map(|delta| EventKind::Scroll { delta }),
            };
            let Some(kind) = kind else { return };

            // 4. compute delay_ms from last_time (after the line above)
            let now = Instant::now();
            let delay_ms = last_time
                .map(|t| now.duration_since(t).as_millis() as u64)
                .unwrap_or(0);
            last_time = Some(now);

            // 5. push a MacroEvent into state.macro_events
            state.macro_events.lock().unwrap().push(MacroEvent {
                enabled: true,
                delay_ms,
                kind,
            });
        });

        if let Err(error) = result {
            eprintln!("Listener error: {:?}", error);
        }
    });
}
