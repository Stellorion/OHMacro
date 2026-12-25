// Status, Record and Play buttons, and the replace question.
import { Button } from "./common/Button";
import { Input } from "./common/Input";
import { prettyHotkey } from "../lib/keys";
import { Circle, Play, Square } from "lucide-react";
import { Panel, lineStyle } from "./common/Panel";

type Props = {
  isPlaying: boolean; isRecording: boolean; isAsking: boolean; recordKey?: string; name?: string; onRename: (name: string) => void; playKey?: string;
  onPlay: () => void; onRecord: () => void; onKeep: () => void; onReplace: () => void;
};

export function TopBar(p: Props) {
  return (
    <Panel title={
        <>
          <span className="flex items-center gap-2 text-xs text-app-text-muted">
            <span className={`size-2 rounded-full ${p.isRecording || p.isPlaying ? "bg-app-red" : "bg-green-500"}`} />
            {p.isRecording ? "Recording" : p.isPlaying ? "Playing" : "Ready"}
          </span>
          {/* key: show the new name after an import or export */}
          <Input key={p.name} aria-label="Profile name" className="mt-1 w-64" defaultValue={p.name}
            onBlur={(e) => e.target.value.trim() && e.target.value !== p.name && p.onRename(e.target.value.trim())}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
        </>
      }
      action={
        <div className="flex gap-2">
          <Button variant="outline" onClick={p.onRecord} disabled={p.isPlaying}>
            {p.isRecording ? <Square size={16} /> : <Circle size={16} className="fill-app-red text-app-red" />}
            {p.isRecording ? "Stop" : "Record"} <kbd>{prettyHotkey(p.recordKey)}</kbd>
          </Button>
          <Button variant="outline" onClick={p.onPlay} disabled={p.isRecording}>
            {p.isPlaying ? <Square size={16} /> : <Play size={16} />}
            {p.isPlaying ? "Stop" : "Play"} <kbd>{prettyHotkey(p.playKey)}</kbd>
          </Button>
        </div>
      }>
      {p.isAsking && (
        <div role="alert" className={lineStyle}>
          <span className="flex-1">Recording will replace your current macro.</span>
          <Button variant="outline" onClick={p.onKeep}>Keep macro</Button>
          <Button variant="destructive" onClick={p.onReplace}>Replace and record</Button>
        </div>
      )}
    </Panel>
  );
}
