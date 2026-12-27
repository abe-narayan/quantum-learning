"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const BAND = 18;

type Segment = { from: number; to: number; fill: string; words: [string, string] };

/**
 * The depolarizing strength p from 0 to 1, marked with what is known about the
 * quantum capacity Q(p) and the classical capacity C(p). `hashingZero` is where
 * the hashing bound reaches zero.
 */
export function DepolarizingRegimes({ hashingZero, caption }: { hashingZero: number; caption: string }) {
  const segments: Segment[] = [
    { from: 0, to: hashingZero, fill: COLOR.ink, words: ["Q > 0", "hashing bound"] },
    { from: hashingZero, to: 1 / 3, fill: COLOR.fill2, words: ["open", "Q may be 0"] },
    { from: 1 / 3, to: 2 / 3, fill: COLOR.ground, words: ["Q = 0", "by no-cloning"] },
    { from: 2 / 3, to: 1, fill: COLOR.ground, words: ["Q = 0, also", "entanglement-breaking"] },
  ];
  const marks = [
    { p: 0, text: "0" },
    { p: hashingZero, text: hashingZero.toFixed(4) },
    { p: 1 / 3, text: "1/3" },
    { p: 2 / 3, text: "2/3" },
    { p: 1, text: "1" },
  ];
  const band = (x: number, y: number, width: number, height: number, fill: string) => (
    <rect x={x} y={y} width={width} height={height} fill={fill} stroke={COLOR.ink} strokeWidth={STROKE.line} />
  );

  /* A phone draws the line upright, so that the short open stretch keeps room. */
  const upright = () => {
    const height = 460;
    const top = 44;
    const bottom = height - 16;
    const y = (p: number) => top + p * (bottom - top);
    const quantum = 96;
    const classical = 14;
    return {
      height,
      content: (
        <>
          <Label x={classical + BAND / 2} y={18} anchor="middle">
            C &gt; 0
          </Label>
          <Label x={quantum + BAND / 2} y={18} anchor="middle">
            Q
          </Label>
          {band(classical, top, BAND, bottom - top, COLOR.ink)}
          {segments.map((s) => (
            <g key={s.from}>{band(quantum, y(s.from), BAND, y(s.to) - y(s.from), s.fill)}</g>
          ))}
          {marks.map((m) => (
            <g key={m.text}>
              <line x1={quantum - 6} x2={quantum} y1={y(m.p)} y2={y(m.p)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={quantum - 9} y={y(m.p) + 5.5} anchor="end" muted>
                {m.text}
              </Label>
            </g>
          ))}
          {segments.map((s) => {
            const mid = (y(s.from) + y(s.to)) / 2;
            return (
              <g key={s.from}>
                <Label x={quantum + BAND + 12} y={mid - 4}>
                  {s.words[0]}
                </Label>
                <Label x={quantum + BAND + 12} y={mid + 14} muted>
                  {s.words[1]}
                </Label>
              </g>
            );
          })}
          <Tex x={quantum - 9} y={18} anchor="end">
            p
          </Tex>
        </>
      ),
    };
  };

  const across = (width: number) => {
    const left = 44;
    const right = width - 12;
    const x = (p: number) => left + p * (right - left);
    const classical = 30;
    const quantum = 74;
    return {
      height: 212,
      content: (
        <>
          <Label x={(left + right) / 2} y={classical - 10} anchor="middle">
            classical: C &gt; 0 for every p below 1
          </Label>
          <Tex x={left - 14} y={classical + 15} anchor="end">
            C
          </Tex>
          {band(left, classical, right - left, BAND, COLOR.ink)}
          <Tex x={left - 14} y={quantum + 15} anchor="end">
            Q
          </Tex>
          {segments.map((s) => (
            <g key={s.from}>{band(x(s.from), quantum, x(s.to) - x(s.from), BAND, s.fill)}</g>
          ))}
          {marks.map((m, i) => (
            <g key={m.text}>
              <line x1={x(m.p)} x2={x(m.p)} y1={quantum + BAND} y2={quantum + BAND + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={x(m.p)} y={quantum + BAND + 24} anchor={i === 1 ? "end" : i === 2 ? "start" : "middle"} muted>
                {m.text}
              </Label>
            </g>
          ))}
          {segments.map((s, i) => {
            const mid = (x(s.from) + x(s.to)) / 2;
            /* The open stretch is narrow, so its words sit a row lower. */
            const low = i === 1 ? 44 : 0;
            const y = quantum + BAND + 48 + low;
            return (
              <g key={s.from}>
                {low > 0 && <line x1={mid} x2={mid} y1={quantum + BAND} y2={y - 16} stroke={COLOR.ink} strokeWidth={STROKE.line} />}
                <Label x={mid} y={y} anchor="middle">
                  {s.words[0]}
                </Label>
                <Label x={mid} y={y + 18} anchor="middle" muted>
                  {s.words[1]}
                </Label>
              </g>
            );
          })}
          <Tex x={right} y={quantum + BAND + 46} anchor="end">
            p
          </Tex>
        </>
      ),
    };
  };

  const draw = ({ width, narrow }: Frame) => (narrow ? upright() : across(width));

  return (
    <Figure caption={caption} className="not-prose">
      <FigureCanvas
        label={`A line of the depolarizing strength p from 0 to 1. The classical capacity is positive for every p below 1. The quantum capacity is positive up to p = ${hashingZero.toFixed(4)}, where the hashing bound reaches zero. From there to 1/3 it is not known where it becomes zero. From p = 1/3 to 1 it is exactly zero by no-cloning, and from p = 2/3 the channel is also entanglement-breaking.`}
        draw={draw}
        smallest={280}
      />
    </Figure>
  );
}
