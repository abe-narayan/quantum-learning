import { weekStartOf } from "@/lib/learning/days";
import { cn } from "@/lib/utils";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** This week, Monday first: a filled dot for a day studied, a ring otherwise,
 *  and a bar under today. A day without study is drawn like a day to come. */
export function WeekDots({ week, today }: { week: boolean[]; today: number }) {
  const todayIndex = today - weekStartOf(today);
  return (
    <ol aria-label="This week" className="grid max-w-76 grid-cols-7">
      {DAYS.map((name, i) => (
        <li
          key={name}
          aria-current={i === todayIndex ? "date" : undefined}
          className={cn(
            "flex flex-col items-center gap-1.5 border-b-[3px] pb-1.5",
            i === todayIndex ? "border-ink" : "border-transparent"
          )}
        >
          <span className="text-t1 text-ink-2">{name}</span>
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
            <circle
              cx="8"
              cy="8"
              r={week[i] ? 7 : 6.25}
              className={week[i] ? "fill-ink" : "fill-none stroke-ink-2 stroke-[1.5]"}
            />
          </svg>
          <span className="sr-only">{week[i] ? "studied" : i > todayIndex ? "to come" : "not studied"}</span>
        </li>
      ))}
    </ol>
  );
}
