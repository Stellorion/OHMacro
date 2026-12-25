// Frontend copy of the Rust event types.
export type MouseButton = "Left" | "Middle" | "Right";

export type EventKind =
  | { type: "MouseMove"; x: number; y: number }
  | { type: "KeyDown"; key: string }
  | { type: "KeyUp"; key: string }
  | { type: "MouseClick"; button: MouseButton; x: number; y: number }
  | { type: "ButtonDown"; button: MouseButton; x: number; y: number }
  | { type: "ButtonUp"; button: MouseButton; x: number; y: number }
  | { type: "Scroll"; delta: number }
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
