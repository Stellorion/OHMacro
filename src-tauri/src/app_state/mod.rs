//! Everything the app keeps in memory.
use crate::macros::state::MacroState;

pub struct AppState {
    pub macro_state: MacroState,
    pub settings: std::sync::Mutex<crate::settings::Settings>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            macro_state: MacroState::default(),
            settings: Default::default(),
        }
    }
}
