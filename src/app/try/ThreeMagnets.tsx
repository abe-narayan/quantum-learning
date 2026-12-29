"use client";

import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Beam, Label } from "@/components/figure/marks";
import { COLOR } from "@/components/figure/spec";

/** The experiment the question is about: SequentialMagnets of the Stern-Gerlach
 *  lesson, with words for its axes and without what comes out. */
export function ThreeMagnets() {
  function draw({ width, narrow }: Frame) {
    const mid = 74;
    const dy = narrow ? 34 : 40;
    const w = narrow ? 34 : 60;
    const h = 2 * dy + 18;
    const thick = narrow ? 5 : 7;
    const m1 = narrow ? 30 : 110;
    const m3 = width - w - (narrow ? 44 : 120);
    const m2 = (m1 + m3) / 2;

    /* A beam from a magnet's upper exit, over to the next entrance. */
    const kept = (from: number, to: number) => {
      const [bend, q] = [from + (to - from) / 2, (to - from) / 4];
      return `M${from} ${mid - 9}C${from + q} ${mid - 9} ${bend - q} ${mid - dy} ${bend} ${mid - dy}C${bend + q} ${mid - dy} ${to - q} ${mid} ${to} ${mid}`;
    };
    /* The lower one, which ends on a stop. */
    const stopped = (from: number, to: number, color: string) => {
      const end = from + (to - from) * 0.55;
      const c = from + (end - from) / 2;
      return (
        <>
          <path d={`M${from} ${mid + 9}C${c} ${mid + 9} ${c} ${mid + dy} ${end} ${mid + dy}`} fill="none" stroke={color} strokeWidth={thick} />
          <rect x={end} y={mid + dy - 12} width={6} height={24} fill={COLOR.ink} />
        </>
      );
    };
    const over = (from: number, to: number, color: string, text: string) => (
      <>
        <path d={kept(from, to)} fill="none" stroke={color} strokeWidth={thick} />
        <Label x={(from + to) / 2} y={mid - dy - 13} anchor="middle">
          {text}
        </Label>
      </>
    );
    const magnet = (x: number, text: string) => (
      <g>
        <ApparatusRect x={x} y={mid - h / 2} width={w} height={h} />
        <Label x={x + w / 2} y={mid + h / 2 + 23} anchor="middle">
          {text}
        </Label>
      </g>
    );

    return {
      height: mid + h / 2 + 32,
      content: (
        <>
          <Beam d={`M0 ${mid}L${m1} ${mid}`} narrow={narrow} />
          {over(m1 + w, m2, COLOR.zero, "keep up")}
          {stopped(m1 + w, m2, COLOR.one)}
          {over(m2 + w, m3, COLOR.ink, "keep left")}
          {stopped(m2 + w, m3, COLOR.ink)}
          {magnet(m1, "up or down")}
          {magnet(m2, "left or right")}
          {magnet(m3, "up or down")}
          <text x={m3 + w + (narrow ? 22 : 44)} y={mid + 13} textAnchor="middle" fill={COLOR.ink} style={{ fontSize: 40, fontWeight: 600 }}>
            ?
          </text>
        </>
      ),
    };
  }

  return (
    <FigureCanvas
      label="Three magnets in a row. The first splits a beam of silver atoms into up and down, and only the up beam goes on. The second, on its side, splits that into left and right, and only the left beam goes on. The third splits up and down again, and a question mark stands behind it."
      draw={draw}
      widths={[320, 760]}
    />
  );
}
