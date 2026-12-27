/**
 * A one-event calendar file (RFC 5545) for a review reminder.
 *
 * A calendar entry is the only reminder a site with no accounts can set: no
 * email, no push permission, nothing stored anywhere but the reader's own
 * calendar, and the reader chooses whether to keep it. It points at /review,
 * which by then has the lesson's problems waiting if the reader answered them.
 */
function stamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

const encoder = new TextEncoder();

/** RFC 5545 section 3.1: no physical line over 75 octets. A longer one is
 *  broken with CRLF plus one space, and the space counts toward the next
 *  line's 75. Breaks fall between code points, never inside a UTF-8 sequence. */
function fold(line: string): string {
  const lines: string[] = [];
  let current = "";
  let octets = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (octets + size > 75) {
      lines.push(current);
      current = " ";
      octets = 1;
    }
    current += char;
    octets += size;
  }
  lines.push(current);
  return lines.join("\r\n");
}

export function reviewReminderIcs({
  start,
  minutes,
  lessonTitle,
  reviewUrl,
  now,
}: {
  start: Date;
  minutes: number;
  /** The lesson the review follows, when there is one. */
  lessonTitle?: string;
  reviewUrl: string;
  now: Date;
}): string {
  const end = new Date(start.getTime() + minutes * 60_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//StudyQuantum//Review reminder//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${now.getTime()}-review@studyquantum`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText("StudyQuantum: review what you learned")}`,
    `DESCRIPTION:${escapeText(`A short review${lessonTitle ? ` after "${lessonTitle}"` : ""}. Your due problems are at ${reviewUrl}`)}`,
    `URL:${reviewUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(fold)
    .concat("")
    .join("\r\n");
}

/** Two calendar days from `now`, at the same LOCAL clock time (so across a
 *  daylight saving change it is 47 or 49 hours later, not 48): long enough
 *  that answering is retrieval rather than recall from a minute ago. Anything
 *  answered today is due from tomorrow, so by then it is waiting on /review.
 *  If that wall-clock time does not exist (the skipped hour), it moves
 *  forward to the next one that does. */
export function reminderStart(now: Date): Date {
  const start = new Date(now);
  start.setDate(start.getDate() + 2);
  return start;
}
