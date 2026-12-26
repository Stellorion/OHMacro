// The main screen: puts the panels together.
import "./App.css";
import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { useMacro } from "./hooks/useMacro";
import { MacroService } from "./services/MacroService";
import { useMacroStore } from "./store/useMacroStore";
import { groupEvents } from "./lib/group";
import { MacroEvent } from "./types/macro-events";
import { TopBar } from "./components/TopBar";
import { Timeline } from "./components/Timeline";
import { EventList } from "./components/EventList";
import { Inspector } from "./components/Inspector";
import { SettingsPanels } from "./components/SettingsPanels";
import { useSettings } from "./hooks/useSettings";

export default function App() {
  const { isPlaying, isRecording, macroEvents, togglePlay, toggleRecord, loadMacroEvents } = useMacro();
  const { setMacroEvents, setRecordingState } = useMacroStore();
  const store = useSettings();
  const [selected, setSelected] = useState({ start: -1, raw: false });
  const [jump, setJump] = useState<{ start: number } | null>(null);
  const [isAsking, setIsAsking] = useState(false); // "replace macro?" banner
  const rows = groupEvents(macroEvents);
  // a sub event is inspected on its own, otherwise the whole row
  const inspected = selected.raw && macroEvents[selected.start]
    ? { ...groupEvents([macroEvents[selected.start]])[0], start: selected.start, indices: [selected.start] }
    : rows.find((r) => r.start === selected.start);
  // earlier versions of the macro, newest last
  const [history, setHistory] = useState<MacroEvent[][]>([]);
  useEffect(() => {
    if (!isRecording) return;
    setHistory([]);
    setMacroEvents([]); // the old macro is gone once recording starts
    setSelected({ start: -1, raw: false });
  }, [isRecording]);
  const isBusy = isPlaying || isRecording;

  useEffect(() => {
    loadMacroEvents();
    const unlisten = listen("confirm-replace", () => setIsAsking(true));
    // an imported profile brought a different macro
    const unlistenImport = listen("macro-changed", () => {
      setSelected({ start: -1, raw: false });
      setHistory([]);
      loadMacroEvents();
    });
    return () => {
      unlisten.then((stop) => stop());
      unlistenImport.then((stop) => stop());
    };
  }, []);

  // show the edit immediately, then save it in the backend
  const apply = (events: MacroEvent[]) => {
    setMacroEvents(events);
    MacroService.setEvents(events);
  };

  const save = (events: MacroEvent[]) => {
    setHistory((old) => [...old.slice(-19), macroEvents]); // keep the last 20
    apply(events);
  };
  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous || isBusy) return;
    setHistory(history.slice(0, -1));
    apply(previous);
  };
  // Ctrl+Z, except while typing in a box (that has its own undo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest("input, textarea");
      if (e.ctrlKey && e.key.toLowerCase() === "z" && !typing) undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const replace = async () => {
    setIsAsking(false);
    setRecordingState(await MacroService.recordReplace());
    setMacroEvents([]);
    setSelected({ start: -1, raw: false });
  };

  return (
    <main className="min-h-screen space-y-4 bg-app-bg p-4 text-app-text-primary [color-scheme:dark]">
      <TopBar name={store.settings?.profile_name} onRename={(profile_name) => store.update({ profile_name })}
        recordKey={store.settings?.record_hotkey} playKey={store.settings?.play_hotkey}
        isPlaying={isPlaying} isRecording={isRecording} isAsking={isAsking}
        onPlay={togglePlay} onRecord={toggleRecord} onKeep={() => setIsAsking(false)} onReplace={replace} />
      <div className="grid items-start gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <Timeline events={macroEvents} rows={rows} selected={selected.start}
            onSelect={(start) => { setSelected({ start, raw: false }); setJump({ start }); }} />
          <EventList events={macroEvents} rows={rows} selected={selected} jump={jump} disabled={isBusy} onSelect={setSelected} onSave={save}
            onUndo={undo} canUndo={history.length > 0} />
        </div>
        <div className="space-y-4">
          <Inspector number={rows.findIndex((r) => r.indices.includes(selected.start)) + 1} total={rows.length} events={macroEvents} row={inspected} disabled={isBusy} onSave={save} />
          <SettingsPanels store={store} disabled={isBusy} />
        </div>
      </div>
    </main>
  );
}
