//! Flags and events shared between threads.
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};

use crate::macros::event::MacroEvent;
use crate::settings::Settings;

#[derive(Clone, Default)]
pub struct MacroState {
    pub(crate) is_playing: Arc<AtomicBool>,
    pub(crate) is_recording: Arc<AtomicBool>,
    pub(crate) macro_events: Arc<Mutex<Vec<MacroEvent>>>,
    pub(crate) settings: Arc<Mutex<Settings>>,
}
