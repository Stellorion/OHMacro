//! Hotkeys and playback options.
use rdev::Key;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Playback {
    pub repeat: u32, // 0 = loop until stopped
    pub speed: f64,
    pub gap_ms: u64,
}

impl Default for Playback {
    fn default() -> Self {
        Self { repeat: 1, speed: 1.0, gap_ms: 250 }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    pub record_hotkey: String,
    pub play_hotkey: String,
    pub playback: Playback,
    pub stops_only: bool,
    pub capture_clicks: bool,
    pub capture_moves: bool,
    pub capture_keys: bool,
    pub ask_before_replace: bool,
    pub keep_in_tray: bool,
    pub profile_name: String, // title shown at the top // record only where the mouse stops
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            record_hotkey: String::from("ctrl+F9"),
            play_hotkey: String::from("ctrl+F10"),
            playback: Playback::default(),
            stops_only: false,
            capture_clicks: true,
            capture_moves: true,
            capture_keys: true,
            ask_before_replace: true,
            keep_in_tray: true,
            profile_name: String::from("Untitled macro"),
        }
    }
}

pub fn parse_settings(text: &str) -> Settings {
    serde_json::from_str(text).unwrap_or_default()
}

impl Settings {
    /// True if pressing `key` while `held` modifiers are down triggers a hotkey.
    /// Such a press is not recorded, but the same key on its own still is.
    pub fn is_hotkey(&self, key: Key, held: &std::collections::HashSet<Key>) -> bool {
        [&self.record_hotkey, &self.play_hotkey].iter().any(|hotkey| {
            let mut parts: Vec<&str> = hotkey.split('+').collect();
            let main = parts.pop().unwrap_or_default().replace("Digit", "Num");
            let is_main = serde_json::from_value::<Key>(serde_json::json!(main)).is_ok_and(|k| k == key);
            is_main
                && parts.iter().all(|part| match part.to_lowercase().as_str() {
                    "ctrl" => held.contains(&Key::ControlLeft) || held.contains(&Key::ControlRight),
                    "shift" => held.contains(&Key::ShiftLeft) || held.contains(&Key::ShiftRight),
                    "alt" => held.contains(&Key::Alt) || held.contains(&Key::AltGr),
                    _ => false,
                })
        })
    }

    /// Modifier keys used by the record hotkey.
    pub fn record_modifiers(&self) -> Vec<Key> {
        let mut keys = Vec::new();
        for part in self.record_hotkey.to_lowercase().split('+') {
            match part {
                "ctrl" => keys.extend([Key::ControlLeft, Key::ControlRight]),
                "shift" => keys.extend([Key::ShiftLeft, Key::ShiftRight]),
                "alt" => keys.extend([Key::Alt, Key::AltGr]),
                _ => {}
            }
        }
        keys
    }
}

#[cfg(test)]
mod tests {
    use super::*; // lets the test see Settings

    #[test]
    fn empty_json_gives_defaults() {
        // "{}" is a settings file with nothing in it
        let s: Settings = serde_json::from_str("{}").unwrap();

        assert_eq!(s.record_hotkey, "ctrl+F9");
        assert_eq!(s.play_hotkey, "ctrl+F10");
    }

    #[test]
    fn partial_json_keeps_other_defaults() {
        let json = r#"{ "play_hotkey": "ctrl+F11" }"#;
        let s: Settings = serde_json::from_str(json).unwrap();

        assert_eq!(s.play_hotkey, "ctrl+F11");
        assert_eq!(s.record_hotkey, "ctrl+F9");
    }

    #[test]
    fn garbage_text_gives_defaults() {
        let hello = "Hello";
        let s = parse_settings(hello);

        assert_eq!(s.record_hotkey, "ctrl+F9");
        assert_eq!(s.play_hotkey, "ctrl+F10");
    }
}
