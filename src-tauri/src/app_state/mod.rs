//! Everything the app keeps in memory.
use crate::{macros::state::MacroState, settings::Settings};
use std::sync::{Arc, Mutex};

pub struct AppState {
    pub macro_state: MacroState,
    pub settings: Arc<Mutex<Settings>>, // same settings the recorder reads
}

impl Default for AppState {
    fn default() -> Self {
        let macro_state = MacroState::default();
        let settings = macro_state.settings.clone();
        Self { macro_state, settings }
    }
}
