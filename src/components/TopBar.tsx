// Status, profile name, Record and Play, and the replace question.
import { Circle, Play, Square } from "lucide-react";
import { prettyHotkey } from "../lib/keys";
import { Button } from "./common/Button";
import { Input } from "./common/Input";
import { Panel, lineStyle } from "./common/Panel";

type Props = {
  isPlaying: boolean; isRecording: boolean; isAsking: boolean;
  recordKey?: string; playKey?: string; name?: string; onRename: (name: string) => void;
  onPlay: () => void; onRecord: () => void; onKeep: () => void; onReplace: () => void;
};

const hint = (hotkey?: string) => (
  <span className="text-xs font-normal text-app-text-muted">
    <kbd className="hotkey-key inline-flex items-center border px-2 py-1 rounded-sm bg-app-bg text-app-text-primary">{prettyHotkey(hotkey)}</kbd>
  </span>
);

export function TopBar(p: Props) {
  const big = "h-11 w-36 gap-2 text-sm font-bold";
  return (
    <Panel
      title={
        <div className="normal-case">
          <span className="flex items-center gap-2 text-xs font-bold text-app-text-muted">
            <span className={`size-2.5 rounded-full ${p.isRecording || p.isPlaying ? "bg-app-red" : "bg-green-500"}`} />
            {p.isRecording ? "Recording" : p.isPlaying ? "Playing" : "Ready"}
          </span>
          {/* key: show the new name after an import or export */}
          <Input key={p.name} aria-label="Profile name" className="mt-2 h-10 w-72 text-xl font-bold md:text-xl" defaultValue={p.name}
            onBlur={(e) => e.target.value.trim() && e.target.value !== p.name && p.onRename(e.target.value.trim())}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
        </div>
      }
      action={
        <div className="flex gap-3">
          <div className="flex flex-col items-center gap-1.5">
            <Button variant="outline" className={`${big} py-6`} onClick={p.onRecord} disabled={p.isPlaying}>
              {p.isRecording ? <Square /> : <Circle className="fill-app-red text-app-red" />}
              {p.isRecording ? "Stop" : "Record"}
            </Button>
            {hint(p.recordKey)}
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Button className={`${big} text-white py-6`} onClick={p.onPlay} disabled={p.isRecording}>
              {p.isPlaying ? <Square className="fill-current" /> : <Play className="fill-current" />}
              {p.isPlaying ? "Stop" : "Play"}
            </Button>
            {hint(p.playKey)}
          </div>
        </div>
      }>
      {p.isAsking && (
        <div role="alert" className={lineStyle}>
          <span className="flex-1">Recording will replace your current macro.</span>
          <Button variant="outline" className="border border-app-surface hover:bg-app-surface" onClick={p.onKeep}>Keep macro</Button>
          <Button className="bg-app-surface text-app-red border border-app-red hover:text-app-text-primary" onClick={p.onReplace}>Replace and record</Button>
        </div>
      )}
    </Panel>
  );
}
