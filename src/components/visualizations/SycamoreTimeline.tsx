"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/*
 * The 53-qubit, 20-cycle Sycamore sampling task. Times as the papers give them:
 * Arute et al. (Nature 574, 505), Pednault et al. (arXiv:1910.09534, 2.55 days,
 * estimated, all amplitudes), Pan, Chen and Zhang (arXiv:2111.03011, about 15 h,
 * one million samples) and Zhao et al. (arXiv:2406.18889, 86.4 s, three million
 * samples; the processor needed 200 s per million).
 */
const YEAR = 3.156e7;
const ROWS = [
  { who: "2019, the experiment’s authors", what: "estimate: 10,000 years", classical: 1e4 * YEAR, processor: 200 },
  { who: "2019, IBM", what: "estimate: 2.5 days, using disk", classical: 2.55 * 86400, processor: 200 },
  { who: "2021, Pan, Chen and Zhang", what: "run: about 15 h on 512 GPUs", classical: 15 * 3600, processor: 200 },
  { who: "2024, Zhao and coauthors", what: "run: 86 s on 1,432 GPUs", classical: 86.4, processor: 600 },
];
const TICKS = [
  { at: 60, name: "1 min" },
  { at: 3600, name: "1 h" },
  { at: 86400, name: "1 day" },
  { at: YEAR, name: "1 year" },
  { at: 1e4 * YEAR, name: "10,000 years" },
];
const LOG_MIN = 1;
const LOG_MAX = 11.6;
const ROW = 74;
/* The first row also names its two dots, on a line of their own under the row's text. */
const KEY = 14;
const DOT = 5;

export function SycamoreTimeline() {
  const draw = ({ width }: Frame) => {
    const w = Math.min(width, 760);
    const left = 6;
    const right = w - 8;
    /* Rounded so server and browser print the same attribute. */
    const x = (seconds: number) =>
      Math.round((left + ((Math.log10(seconds) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (right - left)) * 100) / 100;
    const axis = ROWS.length * ROW + KEY + 12;
    const height = axis + 50;
    return {
      height,
      content: (
        <>
          {ROWS.map((row, i) => {
            const top = i === 0 ? 0 : i * ROW + KEY;
            const y = top + (i === 0 ? 52 + KEY : 52);
            const c = x(row.classical);
            const p = x(row.processor);
            return (
              <g key={row.who}>
                <Label x={left} y={top + 17}>
                  <tspan fontWeight={600}>{row.who}</tspan>
                </Label>
                <Label x={left} y={top + 37} muted>
                  {row.what}
                </Label>
                <line x1={p} x2={c} y1={y + 6} y2={y + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <circle cx={p} cy={y + 6} r={DOT} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
                <circle cx={c} cy={y + 6} r={DOT} fill={COLOR.ink} />
                {i === 0 && (
                  <>
                    <Label x={p + 12} y={y - 4}>
                      processor, 200 s
                    </Label>
                    <Label x={c - 8} y={y - 4} anchor="end">
                      classical
                    </Label>
                  </>
                )}
                {i === 3 && (
                  <Label x={p + 12} y={y + 11}>
                    processor, 600 s for 3 million samples
                  </Label>
                )}
              </g>
            );
          })}
          <line x1={left} x2={right} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {TICKS.map((t) => (
            <g key={t.name}>
              <line x1={x(t.at)} x2={x(t.at)} y1={axis} y2={axis + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={t.at > YEAR ? right : x(t.at)} y={axis + 23} anchor={t.at > YEAR ? "end" : "middle"} muted>
                {t.name}
              </Label>
            </g>
          ))}
          <Label x={(left + right) / 2} y={axis + 45} anchor="middle" muted>
            running time, logarithmic scale
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Classical time (filled) against the processor’s time for the same number of samples (ring), for the 53-qubit, 20-cycle task. The first two classical figures were projected and never run, and IBM’s computes every output amplitude. The 2024 run produced three million samples, so its processor time is three times longer."
      credit={
        <>
          Sources: <a href="https://arxiv.org/abs/1910.11333">Arute et al.</a>,{" "}
          <a href="https://arxiv.org/abs/1910.09534">Pednault et al.</a>,{" "}
          <a href="https://arxiv.org/abs/2111.03011">Pan, Chen and Zhang</a>,{" "}
          <a href="https://arxiv.org/abs/2406.18889">Zhao et al.</a>
        </>
      }
    >
      <FigureCanvas
        shrink
        label="Running times of the 2019 sampling task on a logarithmic time axis. Classical figures fall from an estimated 10,000 years in 2019, to an estimated 2.5 days the same year, to a run of about 15 hours in 2021, to a run of 86 seconds in 2024. The quantum processor took 200 seconds for one million samples and 600 seconds for three million, so only the 2024 classical run is faster than the processor."
        draw={draw}
        widths={[350, 760]}
      />
    </Figure>
  );
}
