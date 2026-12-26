//! Turns our events into real mouse and keyboard input (Windows).
use crate::macros::event::{EventKind, MouseButton};
use rdev::{Button, EventType, Key};
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
    INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_EXTENDEDKEY, KEYEVENTF_KEYUP, SendInput,
    VK_DELETE, VK_DOWN, VK_END, VK_HOME, VK_INSERT, VK_LEFT, VK_NEXT, VK_PRIOR, VK_RIGHT, VK_UP,
};
use windows_sys::Win32::UI::WindowsAndMessaging::SetCursorPos;

pub fn to_rdev_button(button: MouseButton) -> Button {
    match button {
        MouseButton::Left => Button::Left,
        MouseButton::Middle => Button::Middle,
        MouseButton::Right => Button::Right,
    }
}

/// One of our events can need several rdev events (a click = move + press + release).
pub fn to_rdev_events(kind: &EventKind) -> Vec<EventType> {
    match kind {
        EventKind::MouseMove { .. } => vec![],
        EventKind::KeyDown { key } => vec![EventType::KeyPress(*key)],
        EventKind::KeyUp { key } => vec![EventType::KeyRelease(*key)],
        EventKind::ButtonDown { button, .. } => {
            vec![EventType::ButtonPress(to_rdev_button(*button))]
        }
        EventKind::ButtonUp { button, .. } => {
            vec![EventType::ButtonRelease(to_rdev_button(*button))]
        }
        EventKind::MouseClick { button, .. } => vec![
            EventType::ButtonPress(to_rdev_button(*button)),
            EventType::ButtonRelease(to_rdev_button(*button)),
        ],
        EventKind::Scroll { delta, .. } => vec![EventType::Wheel {
            delta_x: (0),
            delta_y: (*delta as i64),
        }],
        EventKind::Wait { .. } => vec![], // the sleep happens in play()
    }
}

/// The Windows virtual-key code for keys that must be sent as "extended".
pub fn extended_vk(key: Key) -> Option<u16> {
    match key {
        Key::LeftArrow => Some(VK_LEFT),
        Key::RightArrow => Some(VK_RIGHT),
        Key::UpArrow => Some(VK_UP),
        Key::DownArrow => Some(VK_DOWN),
        Key::Home => Some(VK_HOME),
        Key::End => Some(VK_END),
        Key::PageUp => Some(VK_PRIOR),
        Key::PageDown => Some(VK_NEXT),
        Key::Insert => Some(VK_INSERT),
        Key::Delete => Some(VK_DELETE),
        _ => None,
    }
}

pub fn send_extended(vk: u16, key_up: bool) {
    let mut flags = KEYEVENTF_EXTENDEDKEY;
    if key_up {
        flags |= KEYEVENTF_KEYUP;
    }
    let input = INPUT {
        r#type: INPUT_KEYBOARD,
        Anonymous: INPUT_0 {
            ki: KEYBDINPUT {
                wVk: vk,
                wScan: 0,
                dwFlags: flags,
                time: 0,
                dwExtraInfo: 0,
            },
        },
    };
    unsafe {
        SendInput(1, &input, std::mem::size_of::<INPUT>() as i32);
    }
}

/// Where the cursor must be before this event runs.
pub fn target_position(kind: &EventKind) -> Option<(i32, i32)> {
    match kind {
        EventKind::MouseMove { x, y } => Some((*x, *y)),
        EventKind::ButtonDown { x, y, .. } => Some((*x, *y)),
        EventKind::ButtonUp { x, y, .. } => Some((*x, *y)),
        EventKind::MouseClick { x, y, .. } => Some((*x, *y)),
        EventKind::Scroll { x, y, .. } => x.zip(*y),
        _ => None,
    }
}

pub fn move_cursor(x: i32, y: i32) {
    unsafe {
        SetCursorPos(x, y);
    }
}

