//! Flashes "OHM ENABLED" / "OHM DISABLED" by the mouse when playback starts or ends.
use crate::app_state::AppState;
use std::{sync::atomic::Ordering, thread, time::{Duration, Instant}};
use tauri::{App, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder};

pub fn create(app: &App) -> tauri::Result<()> {
    let window = WebviewWindowBuilder::new(app, "indicator", WebviewUrl::App("indicator.html".into()))
        .inner_size(130.0, 30.0)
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
        let mut was_playing = false;
        let mut hide_at: Option<Instant> = None; // set while the badge is visible
        loop {
            let playing = app.state::<AppState>().macro_state.is_playing.load(Ordering::SeqCst);
            let changed = playing != was_playing;
            was_playing = playing;
            if changed {
                // 1 s fully visible + 0.4 s fade (see indicator.html)
                hide_at = Some(Instant::now() + Duration::from_millis(1450));
            }
            if hide_at.is_some() {
                if let Ok(cursor) = app.cursor_position() {
                    let _ = window.set_position(PhysicalPosition::new(cursor.x + 16.0, cursor.y + 20.0));
                }
            }
            if changed {
                let _ = window.eval(&format!("flash({playing})"));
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
