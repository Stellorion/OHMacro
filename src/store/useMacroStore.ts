import { create } from "zustand";
import { MacroTypes } from "../types/macro-types";

export const useMacroStore = create<MacroTypes>((set) => ({
    isRunning: false,
    isRecording: false,

    setRunningState: (isRunning) =>
        set({ isRunning }),
    setRecordingState: (isRecording) =>
        set({ isRecording }),
}));