use crate::macros::event::{EventKind, MouseButton};
use crate::macros::state::MacroState;
use rdev::{Button, EventType, simulate};
use std::{sync::atomic::Ordering, thread, time::Duration};

fn to_rdev_button(button: MouseButton) -> Button {
    match button {
        MouseButton::Left => Button::Left,
        MouseButton::Middle => Button::Middle,
        MouseButton::Right => Button::Right,
    }
}

/// One of our events can need several rdev events (a click = move + press + release).
fn to_rdev_events(kind: &EventKind) -> Vec<EventType> {
    match kind {
        EventKind::MouseMove { x, y } => vec![EventType::MouseMove {
            x: *x as f64,
            y: *y as f64,
        }],
        EventKind::KeyDown { key } => vec![EventType::KeyPress(*key)],
        EventKind::KeyUp { key } => vec![EventType::KeyRelease(*key)],
        EventKind::ButtonDown { button, x, y } => vec![
            EventType::MouseMove {
                x: *x as f64,
                y: *y as f64,
            },
            EventType::ButtonPress(to_rdev_button(*button)),
        ],
        EventKind::ButtonUp { button, x, y } => vec![
            EventType::MouseMove {
                x: *x as f64,
                y: *y as f64,
            },
            EventType::ButtonRelease(to_rdev_button(*button)),
        ],
        EventKind::MouseClick { button, x, y } => vec![
            EventType::MouseMove {
                x: *x as f64,
                y: *y as f64,
            },
            EventType::ButtonPress(to_rdev_button(*button)),
            EventType::ButtonRelease(to_rdev_button(*button)),
        ],
        EventKind::Scroll { delta } => vec![
            EventType::Wheel {
                delta_x: (0),
                delta_y: (*delta as i64),
            },
        ],
        EventKind::Wait { .. } => vec![], // the sleep happens in play()
    }
}

pub fn play(state: MacroState) {
    thread::spawn(move || {
        let events = state.macro_events.lock().unwrap().clone();

        for event in events {
            if !state.is_running.load(Ordering::SeqCst) {
                break; // user pressed Stop
            }
            if !event.enabled {
                continue;
            }

            thread::sleep(Duration::from_millis(event.delay_ms));

            if let EventKind::Wait { ms } = event.kind {
                thread::sleep(Duration::from_millis(ms));
                continue;
            }

            for e in to_rdev_events(&event.kind) {
                if let Err(error) = simulate(&e) {
                    eprintln!("Could not simulate {:?}: {:?}", e, error);
                }
            }
        }
        state.is_running.store(false, Ordering::SeqCst);
    });
}
