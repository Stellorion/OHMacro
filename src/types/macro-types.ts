// Shape of the UI store.
import { MacroEvent } from "./macro-events";

export interface MacroStore {
    isPlaying: boolean;
    isRecording: boolean;
    macroEvents: MacroEvent[];

    setPlayingState: (isPlaying: boolean) => void;
    setRecordingState: (isRecording: boolean) => void;
    setMacroEvents: (events: MacroEvent[]) => void;
}