// Frontend copy of the Rust event types.
export type MouseButton = "Left" | "Middle" | "Right";

export type EventKind =
  | { type: "MouseMove"; x: number; y: number }
  | { type: "KeyDown"; key: string }
  | { type: "KeyUp"; key: string }
  | { type: "MouseClick"; button: MouseButton; x: number; y: number }
  | { type: "ButtonDown"; button: MouseButton; x: number; y: number }
  | { type: "ButtonUp"; button: MouseButton; x: number; y: number }
  | { type: "Scroll"; delta: number; x?: number; y?: number }
  | { type: "Wait"; ms: number };

export interface MacroEvent {
  enabled: boolean;
  delayMs: number;
  kind: EventKind;
}

export interface Playback {
  repeat: number; // 0 = loop
  speed: number;
  gapMs: number;
}

// Same field names as the Rust Settings struct.
export interface Settings {
  record_hotkey: string;
  play_hotkey: string;
  playback: Playback;
  stops_only: boolean;
  capture_clicks: boolean;
  capture_moves: boolean;
  capture_keys: boolean;
  ask_before_replace: boolean;
  keep_in_tray: boolean;
  profile_name: string;
}
