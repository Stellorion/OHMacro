// Dragging a row to a new place in the list.
import { RefObject, useEffect, useState } from "react";

type Drag = { from: number; over: number }; // both are a row's first event index

export function useRowDrag(list: RefObject<HTMLDivElement | null>, onDrop: (from: number, to: number) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);

  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => {
      // scroll the list when the pointer is near its top or bottom
      const box = list.current!.getBoundingClientRect();
      if (e.clientY < box.top + 30) list.current!.scrollTop -= 12;
      if (e.clientY > box.bottom - 30) list.current!.scrollTop += 12;
      const row = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-row]");
      if (row) setDrag({ from: drag.from, over: Number(row.dataset.row) });
    };
    const drop = () => {
      if (drag.from !== drag.over) onDrop(drag.from, drag.over);
      setDrag(null);
    };
    const cancel = () => setDrag(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", cancel);
    };
  });

  const start = (from: number) => setDrag({ from, over: from });
  const dropStyle = (row: number) => {
    if (!drag || drag.over !== row || drag.from === row) return "";
    return row > drag.from ? "!border-b-2 !border-b-app-red" : "border-t-2 border-t-app-red";
  };
  return { start, dropStyle };
}
