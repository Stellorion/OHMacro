import { useEffect } from "react";
import { MacroService } from "../services/MacroService";
import { useMacroStore } from "../store/useMacroStore";
import { listen } from "@tauri-apps/api/event";

export const useMacro = () => {
  const isRunning = useMacroStore((state) => state.isRunning);
  const setRunningState = useMacroStore((state) => state.setRunningState);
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
      setRunningState(false);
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
      setRunningState(e.payload);
    });
    return () => {
      unlistenMacro.then((f) => f());
      unlistenRecording.then((f) => f());
      unlistenPlaying.then((f) => f());
    };
  }, []);

  const toggleMacro = async () => {
    try {
      const isRunningNow = await MacroService.toggleMacro();
      setRunningState(isRunningNow);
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
    isRunning,
    isRecording,
    macroEvents,
    toggleMacro,
    toggleRecord,
    loadMacroEvents,
  };
};
