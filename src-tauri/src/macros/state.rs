use std::sync::atomic::{AtomicBool};
use std::sync::{Arc};

#[derive(Clone)]
pub struct MacroState {
    pub(crate) is_running: Arc<AtomicBool>,
    pub(crate) is_recording: Arc<AtomicBool>,
}

impl Default for MacroState {
    fn default() -> Self {
        Self {
            is_running: Arc::new(AtomicBool::new(false)),
            is_recording: Arc::new(AtomicBool::new(false)),
        }
    }
}
