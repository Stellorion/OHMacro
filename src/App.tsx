import "./App.css";
import { useMacro } from "./hooks/useMacro";
import { Play, Square, Circle } from "lucide-react";
import { Button } from "./components/common/Button";
import { useEffect } from "react";

function App() {
  const { isRunning, isRecording, macroEvents, toggleMacro, toggleRecord, loadMacroEvents } = useMacro();

  useEffect(() => {
  loadMacroEvents();
}, []);

  return (
    <main>
      <h1 className="">OHMacro</h1>
      <Button
        onClick={toggleMacro}
        className={"bg-app-surface text-app-text-primary"}
      >
        {isRunning ? (
          <>
            <Square data-icon="inline-start" className="fill-current" /> Stop
          </>
        ) : (
          <>
            <Play data-icon="inline-start" className="fill-current" /> Play
          </>
        )}
      </Button>
      <Button
        onClick={toggleRecord}
        className={"bg-app-surface text-app-text-primary"}
      >
        {isRecording ? (
          <>
            <Square data-icon="inline-start" className="fill-current" /> Stop
          </>
        ) : (
          <>
            <Circle data-icon="inline-start" className="fill-current" /> Record
          </>
        )}
      </Button>
      <pre>{JSON.stringify(macroEvents, null, 2)}</pre>
    </main>
  );
}

export default App;