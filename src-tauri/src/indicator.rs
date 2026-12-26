//! Flashes a badge by the mouse when recording or playback starts or ends.
use crate::app_state::AppState;
use std::{sync::atomic::Ordering, thread, time::{Duration, Instant}};
use tauri::{App, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder};

pub fn create(app: &App) -> tauri::Result<()> {
    let window = WebviewWindowBuilder::new(app, "indicator", WebviewUrl::App("indicator.html".into()))
        .inner_size(190.0, 30.0)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .resizable(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .visible(false)
        .focused(false)
        .focusable(false) // never takes the keyboard away from your other app
        .build()?;
    window.set_ignore_cursor_events(true)?; // clicks go straight through

    let app = app.handle().clone();
    thread::spawn(move || {
        let (mut was_playing, mut was_recording) = (false, false);
        let mut hide_at: Option<Instant> = None; // set while the badge is visible
        loop {
            let state = app.state::<AppState>();
            let playing = state.macro_state.is_playing.load(Ordering::SeqCst);
            let recording = state.macro_state.is_recording.load(Ordering::SeqCst);
            // (text, background color) when something has just started or ended
            let badge = if recording != was_recording {
                Some(if recording { ("OHM RECORDING", "#8a5300") } else { ("OHM RECORD STOPPED", "#3f3f46") })
            } else if playing != was_playing {
                Some(if playing { ("OHM ENABLED", "#0f4d37") } else { ("OHM DISABLED", "#6b1d1d") })
            } else {
                None
            };
            (was_playing, was_recording) = (playing, recording);
            if badge.is_some() {
                // 1 s fully visible + 0.4 s fade (see indicator.html)
                hide_at = Some(Instant::now() + Duration::from_millis(1450));
            }
            if hide_at.is_some() {
                if let Ok(cursor) = app.cursor_position() {
                    let _ = window.set_position(PhysicalPosition::new(cursor.x + 16.0, cursor.y + 20.0));
                }
            }
            if let Some((text, color)) = badge {
                let _ = window.eval(&format!("flash('{text}', '{color}')"));
                let _ = window.show();
            }
            if hide_at.is_some_and(|time| Instant::now() >= time) {
                hide_at = None;
                let _ = window.hide();
            }
            thread::sleep(Duration::from_millis(16));
        }
    });
    Ok(())
}
