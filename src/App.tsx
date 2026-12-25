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
import { RecordingPanel } from "./components/RecordingPanel";
import { PlaybackPanel } from "./components/PlaybackPanel";

export default function App() {
  const { isPlaying, isRecording, macroEvents, togglePlay, toggleRecord, loadMacroEvents } = useMacro();
  const { setMacroEvents, setRecordingState } = useMacroStore();
  const [selected, setSelected] = useState(-1); // index of the row's first event
  const [isAsking, setIsAsking] = useState(false); // "replace macro?" banner
  const rows = groupEvents(macroEvents);
  const isBusy = isPlaying || isRecording;

  useEffect(() => {
    loadMacroEvents();
    const unlisten = listen("confirm-replace", () => setIsAsking(true));
    return () => { unlisten.then((stop) => stop()); };
  }, []);

  // show the edit immediately, then save it in the backend
  const save = (events: MacroEvent[]) => {
    setMacroEvents(events);
    MacroService.setEvents(events);
  };

  const replace = async () => {
    setIsAsking(false);
    setRecordingState(await MacroService.recordReplace());
    setMacroEvents([]);
    setSelected(-1);
  };

  return (
    <main className="min-h-screen space-y-4 bg-app-bg p-4 text-app-text-primary [color-scheme:dark]">
      <TopBar isPlaying={isPlaying} isRecording={isRecording} isAsking={isAsking}
        onPlay={togglePlay} onRecord={toggleRecord} onKeep={() => setIsAsking(false)} onReplace={replace} />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Timeline events={macroEvents} rows={rows} selected={selected} onSelect={setSelected} />
          <EventList events={macroEvents} rows={rows} selected={selected} disabled={isBusy} onSelect={setSelected} onSave={save} />
        </div>
        <div className="space-y-4">
          <Inspector events={macroEvents} row={rows.find((r) => r.start === selected)} disabled={isBusy} onSave={save} />
          <PlaybackPanel />
          <RecordingPanel disabled={isBusy} />
        </div>
      </div>
    </main>
  );
}
