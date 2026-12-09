use std::sync::atomic::{AtomicBool};
use std::sync::{Arc, Mutex};

use crate::macros::event::MacroEvent;

#[derive(Clone)]
pub struct MacroState {
    pub(crate) is_running: Arc<AtomicBool>,
    pub(crate) is_recording: Arc<AtomicBool>,
    pub(crate) macro_events: Arc<Mutex<Vec<MacroEvent>>>,
}

impl Default for MacroState {
    fn default() -> Self {
        Self {
            is_running: Arc::new(AtomicBool::new(false)),
            is_recording: Arc::new(AtomicBool::new(false)),
            macro_events: Arc::new(Mutex::new(Vec::new())),
        }
    }
}
