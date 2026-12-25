//! Plays the current macro on a background thread.
use crate::macros::event::{EventKind, MouseButton};
use crate::macros::input::*;
use crate::macros::state::MacroState;
use crate::settings::Playback;
use rdev::{EventType, Key, simulate};
use std::collections::HashSet;
use std::{sync::atomic::Ordering, thread, time::{Duration, Instant}};
use tauri::{AppHandle, Emitter};

/// Waits until `ms` after the previous deadline. Returns false if Stop was pressed.
fn wait(state: &MacroState, due: &mut Instant, ms: u64) -> bool {
    *due += Duration::from_millis(ms);
    while state.is_playing.load(Ordering::SeqCst) {
        let left = due.saturating_duration_since(Instant::now());
        if left.is_zero() {
            return true;
        }
        thread::sleep(left.min(Duration::from_millis(10)));
    }
    false
}

pub fn play(state: MacroState, app: AppHandle, options: Playback) {
    thread::spawn(move || {
        let events = state.macro_events.lock().unwrap().clone();
        let mut held: HashSet<Key> = HashSet::new();

        let mut buttons: Vec<MouseButton> = Vec::new();
        let speed = options.speed.clamp(0.1, 10.0);
        let scaled = |ms: u64| (ms as f64 / speed) as u64;
        let mut pass = 0;
        let mut due = Instant::now();

        'passes: while options.repeat == 0 || pass < options.repeat {
        if pass > 0 && !wait(&state, &mut due, options.gap_ms.max(10)) {
            break;
        }
        pass += 1;
        for event in &events {
            if !state.is_playing.load(Ordering::SeqCst) {
                break 'passes; // user pressed Stop
            }
            if !event.enabled {
                continue;
            }

            if !wait(&state, &mut due, scaled(event.delay_ms)) {
                break 'passes;
            }

            if let EventKind::Wait { ms } = event.kind {
                wait(&state, &mut due, scaled(ms));
                continue;
            }

            match &event.kind {
                EventKind::KeyDown { key } => {
                    held.insert(*key);
                }
                EventKind::KeyUp { key } => {
                    held.remove(key);
                }
                EventKind::ButtonDown { button, .. } => buttons.push(*button),
                EventKind::ButtonUp { button, .. } => buttons.retain(|b| b != button),
                _ => {}
            }

            if let Some((x, y)) = target_position(&event.kind) {
                move_cursor(x, y)
            }

            let extended = match &event.kind {
                EventKind::KeyDown { key } => extended_vk(*key).map(|vk| (vk, false)),
                EventKind::KeyUp { key } => extended_vk(*key).map(|vk| (vk, true)),
                _ => None,
            };

            if let Some((vk, key_up)) = extended {
                send_extended(vk, key_up);
                continue; // skip the rdev path for this event
            }

            for e in to_rdev_events(&event.kind) {
                if let Err(error) = simulate(&e) {
                    eprintln!("Could not simulate {:?}: {:?}", e, error);
                }
            }
        }

        }

        for button in buttons {
            let _ = simulate(&EventType::ButtonRelease(to_rdev_button(button)));
        }

        // safety net: runs after a normal finish AND after Stop
        for key in held {
            let release = EventType::KeyRelease(key);

            if let Err(error) = simulate(&release) {
                eprintln!("Could not release key {:?}: {:?}", key, error);
            }
        }

        state.is_playing.store(false, Ordering::SeqCst);
        let _ = app.emit("macro-finished", ());
    });
}
