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

  useEffect(() => {
    const unlisten = listen("macro-finished", () => {
      setRunningState(false)
    });
    return () => {
      unlisten.then((f) => f());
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

  const loadMacroEvents = async () => {
    try {
      const events = await MacroService.getMacroEvents();
      setMacroEvents(events);
    } catch (error) {
      console.log("Unable to load macro events:", error);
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
