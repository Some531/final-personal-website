import { BoardCurrent } from "./BoardCurrent";

/**
 * Circuit board traces down both sides of the page with current running
 * through them, on screens wide enough to have space. The traces are styled
 * in globals.css.
 */
export function PcbTraces() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden overflow-clip xl:block"
    >
      <div className="pcb-traces" />
      <div className="pcb-traces -scale-x-100" />
      <BoardCurrent />
    </div>
  );
}
