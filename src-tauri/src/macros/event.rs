//! The data that makes up a macro.
use rdev::Key;
use serde::{Deserialize, Serialize};

/// Which mouse button is clicked.
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub enum MouseButton {
    Left,
    Middle,
    Right,
}

/// Kinds of actions that can be captured.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum EventKind {
    MouseMove { x: i32, y: i32 },
    MouseClick { button: MouseButton, x: i32, y: i32 },
    ButtonDown { button: MouseButton, x: i32, y: i32 },
    ButtonUp { button: MouseButton, x: i32, y: i32 },
    Scroll {
        delta: i32, // negative = down, positive = up
        #[serde(default, skip_serializing_if = "Option::is_none")]
        x: Option<i32>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        y: Option<i32>,
    },
    KeyDown { key: Key },
    KeyUp { key: Key },
    Wait { ms: u64 },
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MacroEvent {
    pub enabled: bool,
    pub delay_ms: u64, // time since the previous event
    pub kind: EventKind,
}
