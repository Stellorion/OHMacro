use serde::{Deserialize, Serialize};

/// Which mouse button is clicked.
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum MouseButton {
    Left,
    Middle,
    Right,
}

/// Kinds of actions that can be captured.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
#[serde(tag = "type")]
pub enum EventKind {
    MouseMove { x: i32, y: i32 },
    MouseClick { button: MouseButton, x: i32, y: i32 },
    ButtonDown { button: MouseButton, x: i32, y: i32 },
    ButtonUp { button: MouseButton, x: i32, y: i32 },
    Scroll { delta: i32 },       // negative = down, positive = up
    KeyPress { keys: String },   // e.g. "Ctrl+C"
    Wait { ms: u64 },
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct MacroEvent {
    pub enabled: bool,
    pub delay_ms: u64,   // time since the previous event
    pub kind: EventKind,
}