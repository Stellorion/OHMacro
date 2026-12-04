use crate::macros::state::MacroState;

pub struct AppState {
    pub macro_cmd: MacroState,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            macro_cmd: MacroState::default(),
        }
    }
}
