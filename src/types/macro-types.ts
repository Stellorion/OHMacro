import { MacroEvent } from "./macro-events";

export interface MacroTypes {
    isRunning: boolean;
    isRecording: boolean;
    macroEvents: MacroEvent[];

    setRunningState: (isRunning: boolean) => void;
    setRecordingState: (isRecording: boolean) => void;
    setMacroEvents: (events: MacroEvent[]) => void;
}