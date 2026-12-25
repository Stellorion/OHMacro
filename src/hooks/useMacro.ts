// Connects the UI to the backend: play, record, and their events.
import { useEffect } from "react";
import { MacroService } from "../services/MacroService";
import { useMacroStore } from "../store/useMacroStore";
import { listen } from "@tauri-apps/api/event";

export const useMacro = () => {
  const isPlaying = useMacroStore((state) => state.isPlaying);
  const setPlayingState = useMacroStore((state) => state.setPlayingState);
  const isRecording = useMacroStore((state) => state.isRecording);
  const setRecordingState = useMacroStore((state) => state.setRecordingState);
  const macroEvents = useMacroStore((state) => state.macroEvents);
  const setMacroEvents = useMacroStore((state) => state.setMacroEvents);

  const loadMacroEvents = async () => {
    try {
      const events = await MacroService.getMacroEvents();
      setMacroEvents(events);
    } catch (error) {
      console.log("Unable to load macro events:", error);
    }
  };

  useEffect(() => {
    const unlistenMacro = listen("macro-finished", () => {
      setPlayingState(false);
    });
    const unlistenRecording = listen<boolean>(
      "recording-changed",
      async (e) => {
        setRecordingState(e.payload);

        if (e.payload === false) {
          await loadMacroEvents();
        }
      },
    );
    const unlistenPlaying = listen<boolean>("playing-changed", (e) => {
      setPlayingState(e.payload);
    });
    return () => {
      unlistenMacro.then((f) => f());
      unlistenRecording.then((f) => f());
      unlistenPlaying.then((f) => f());
    };
  }, []);

  const togglePlay = async () => {
    try {
      const isRunningNow = await MacroService.togglePlay();
      setPlayingState(isRunningNow);
    } catch (error) {
      console.log("Unable to toggle the Macro:", error);
    }
  };

  const toggleRecord = async () => {
    try {
      const isRecordingNow = await MacroService.toggleRecord();
      setRecordingState(isRecordingNow);

      if (!isRecordingNow) {
        await loadMacroEvents();
      }
    } catch (error) {
      console.error("Unable to toggle recording:", error);
    }
  };

  return {
    isPlaying,
    isRecording,
    macroEvents,
    togglePlay,
    toggleRecord,
    loadMacroEvents,
  };
};
