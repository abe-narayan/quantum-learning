/** A thin ink bar on a hairline. The words beside it carry the numbers, so the
 *  bar is hidden from screen readers. */
export function Meter({ fraction }: { fraction: number }) {
  return (
    <span aria-hidden="true" className="relative block h-[3px] w-full">
      <span className="absolute inset-x-0 bottom-0 border-b border-rule" />
      <span className="absolute bottom-0 left-0 border-b-[3px] border-ink" style={{ width: `${fraction * 100}%` }} />
    </span>
  );
}
