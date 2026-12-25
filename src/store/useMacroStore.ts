// UI state shared between components.
import { create } from "zustand";
import { MacroStore } from "../types/macro-types";

export const useMacroStore = create<MacroStore>((set) => ({
    isPlaying: false,
    isRecording: false,
    macroEvents: [],

    setPlayingState: (isPlaying) =>
        set({ isPlaying }),
    setRecordingState: (isRecording) =>
        set({ isRecording }),
    setMacroEvents: (events) => 
        set({ macroEvents: events }),
}));