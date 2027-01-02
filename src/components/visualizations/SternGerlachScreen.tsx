"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Beam, Dimension, Label, Leader, type Point } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

const SOURCE =
  "https://physicstoday.aip.org/features/stern-and-gerlach-how-a-bad-cigar-helped-reorient-atomic-physics";

const outline = { stroke: COLOR.edge, strokeWidth: STROKE.outline, strokeLinejoin: "round" as const };
const thin = { stroke: COLOR.ink, strokeWidth: STROKE.line };

const lines = (x: number, y: number, text: readonly string[]) =>
  text.map((line, i) => (
    <Label key={line} x={x} y={y + 21 * i}>
      {line}
    </Label>
  ));

/** The magnet cut across the beam: a knife-edged N pole above a grooved S pole. */
function section(x: number, y: number, width: number, height: number) {
  const z = Math.min(height / 156, width / 144);
  const cx = x + width / 2;
  const cy = y + 74 * z;
  const at = (u: number, v: number) => `${cx + u * z} ${cy + v * z}`;
  const poly = (points: readonly Point[]) => `M${points.map(([u, v]) => at(u, v)).join("L")}Z`;
  return (
    <g>
      <path d={poly([[-72, -74], [72, -74], [72, -42], [0, -10], [-72, -42]])} fill={COLOR.apparatus} {...outline} />
      <path
        d={poly([[-72, 82], [72, 82], [72, 16], [27, 16], [27, 40], [-27, 40], [-27, 16], [-72, 16]])}
        fill={COLOR.apparatus}
        {...outline}
      />
      {/* Field lines leave the knife edge close together and spread into the groove. */}
      {[-1, -0.5, 0, 0.5, 1].map((u) => {
        const outer = Math.abs(u) === 1;
        return (
          <path
            key={u}
            d={`M${at(u * 24, -9 - Math.abs(u) * 11)}C${at(u * 26, 4)} ${at(u * 30, 6)} ${at(u * (outer ? 36 : 22), outer ? 15 : 39)}`}
            fill="none"
            {...thin}
            opacity={0.6}
          />
        );
      })}
      <circle cx={cx} cy={cy + 5 * z} r={4.5} fill={COLOR.ink} />
      <Label x={cx} y={cy - 44 * z} anchor="middle" color={COLOR.edge}>
        N
      </Label>
      <Label x={cx} y={cy + 66 * z} anchor="middle" color={COLOR.edge}>
        S
      </Label>
    </g>
  );
}

/** The face of the screen: the classical band, or the two spots. */
function plate(x: number, y: number, width: number, height: number, title: string, result: boolean) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const apart = height * 0.29;
  const r = height * 0.115;
  return (
    <g>
      <Label x={x} y={y - 14}>
        {title}
      </Label>
      <ApparatusRect x={x} y={y} width={width} height={height} />
      {result ? (
        <>
          <circle cx={cx} cy={cy - apart} r={r} fill={COLOR.zero} {...outline} />
          <circle cx={cx} cy={cy + apart} r={r} fill={COLOR.one} {...outline} />
        </>
      ) : (
        <rect x={cx - r} y={cy - apart - r} width={2 * r} height={2 * (apart + r)} rx={r} fill={COLOR.classical} {...outline} />
      )}
    </g>
  );
}

function draw({ width, narrow, id }: Frame) {
  const y = narrow ? 140 : 144;
  const oven = narrow ? 34 : 60;
  const magnetStart = Math.round(width * (narrow ? 0.25 : 0.282));
  const magnetEnd = Math.round(width * (narrow ? 0.49 : 0.516));
  // Room beside the screen for the splitting and its value.
  const screen = width - (narrow ? 88 : 100);
  const screenWidth = narrow ? 10 : 13;
  const screenHalf = narrow ? 70 : 90;
  const split = narrow ? 44 : 58;
  // Half the space between the poles, wide enough for the split beams to leave it.
  const gap = narrow ? 21 : 22;
  const pole = narrow ? 44 : 62;
  const beam = narrow ? 7 : 9;
  const mid = (magnetStart + magnetEnd) / 2;

  // Straight up to the magnet, a parabola inside it, straight again after it.
  const inside = magnetEnd - magnetStart;
  const k = split / (2 * inside * (screen - magnetEnd) + inside * inside);
  const path = (sign: 1 | -1) =>
    `M${magnetStart} ${y}Q${mid} ${y} ${magnetEnd} ${y - sign * k * inside * inside}L${screen + 4} ${y - sign * split}`;

  const dimensionY = y + gap + pole + (narrow ? 18 : 24);
  const dimensionX = screen + (narrow ? 24 : 32);
  const slits = narrow
    ? [0.35, 0.7].map((share) => Math.round(oven + share * (magnetStart - oven)))
    : [Math.round(width * 0.127), Math.round(width * 0.198)];
  // Shorter on a phone, where the slits stand close to the oven and its name.
  const slitLength = narrow ? 24 : 36;

  const apparatus = (
    <>
      <Label x={0} y={16}>
        Side view
      </Label>
      <ApparatusRect x={magnetStart} y={y - gap - pole} width={inside} height={pole} label="N" />
      <ApparatusRect x={magnetStart} y={y + gap} width={inside} height={pole} label="S" />
      <Beam d={`M${oven} ${y}H${magnetStart + 0.5}`} narrow={narrow} />
      <clipPath id={`${id}up`}>
        <rect width={width} height={y} />
      </clipPath>
      <clipPath id={`${id}down`}>
        <rect y={y} width={width} height={y} />
      </clipPath>
      <path d={path(1)} clipPath={`url(#${id}up)`} fill="none" stroke={COLOR.zero} strokeWidth={beam} />
      <path d={path(-1)} clipPath={`url(#${id}down)`} fill="none" stroke={COLOR.one} strokeWidth={beam} />
      <rect x={0} y={y - oven / 2} width={oven} height={oven} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Label x={narrow ? 0 : oven / 2} y={y + 52} anchor={narrow ? "start" : "middle"}>
        Ag oven
      </Label>
      {slits.map((x) => (
        <g key={x}>
          {[y - 6 - slitLength, y + 6].map((top) => (
            <ApparatusRect key={top} x={x - 4} y={top} width={8} height={slitLength} />
          ))}
        </g>
      ))}
      {narrow ? (
        <>
          {lines(0, y - 84, ["slit,", "0.03 mm"])}
          <Leader points={[[slits[0], y - 57], [slits[1], y - 8 - slitLength]]} />
        </>
      ) : (
        <>
          <Label x={(slits[0] + slits[1]) / 2 + 8} y={y + 72} anchor="middle">
            slit, 0.03 mm
          </Label>
          <Leader points={[[slits[1], y + 56], [slits[1], y + 8 + slitLength]]} />
          {/* Where the section below is cut. */}
          <path d={`M${mid} ${y - gap - pole - 22}v16`} stroke={COLOR.ink} strokeWidth={3} />
          <Label x={mid + 9} y={y - gap - pole - 9}>
            A
          </Label>
        </>
      )}
      <ApparatusRect x={screen} y={y - screenHalf} width={screenWidth} height={2 * screenHalf} />
      <Label x={screen + screenWidth / 2} y={y + screenHalf + 22} anchor="middle">
        screen
      </Label>
      <Dimension from={[magnetStart, y + gap + pole]} to={[magnetEnd, y + gap + pole]} value="3.5 cm" offset={dimensionY - y - gap - pole} />
      {[-split, split].map((dy) => (
        <line key={dy} x1={screen + screenWidth + 3} y1={y + dy} x2={dimensionX + 7} y2={y + dy} {...thin} opacity={EXTENSION_OPACITY} />
      ))}
      <Dimension from={[dimensionX, y - split]} to={[dimensionX, y + split]} value="0.2 mm" />
    </>
  );

  const rule = narrow ? 260 : 290;
  const divider = <line x1={0} y1={rule} x2={width} y2={rule} {...thin} opacity={0.25} />;

  if (narrow) {
    const top = 302;
    const height = 124;
    const each = (width - 16) / 2;
    const tight = each < 140;
    return {
      height: 610,
      content: (
        <>
          {apparatus}
          {divider}
          {plate(0, top, each, height, tight ? "Prediction" : "Classical prediction", false)}
          {plate(each + 16, top, each, height, tight ? "Result" : "Actual result", true)}
          <Label x={0} y={top + height + 22} muted>
            {tight ? "one band" : "one continuous band"}
          </Label>
          <Label x={each + 16} y={top + height + 22} muted>
            two spots
          </Label>
          {section(0, 482, 120, 124)}
          {lines(138, 524, ["The magnet, seen", "along the beam. Its", "field is stronger", "at the top."])}
        </>
      ),
    };
  }

  const top = 352;
  const height = 156;
  const plateWidth = Math.round(width * 0.307);
  const first = width - 2 * plateWidth - 36;
  // The note goes beside the section where it clears the first plate, else under it.
  const beside = first >= 264;
  return {
    height: top + height + 34,
    content: (
      <>
        {apparatus}
        {divider}
        <Label x={0} y={top - 14}>
          {beside ? "Section A, along the beam" : "Section A"}
        </Label>
        {beside ? (
          <>
            {section(0, top, 144, height)}
            {lines(164, top + 68, ["The field is", "stronger at", "the top."])}
          </>
        ) : (
          <>
            {section(0, top, 120, 130)}
            {lines(0, top + 152, ["The field is stronger", "at the top."])}
          </>
        )}
        {plate(first, top, plateWidth, height, "Classical prediction", false)}
        {plate(width - plateWidth, top, plateWidth, height, "Actual result", true)}
        <Label x={first} y={top + height + 26} muted>
          one continuous band
        </Label>
        <Label x={width - plateWidth} y={top + height + 26} muted>
          {plateWidth < 210 ? "two spots" : "two spots, nothing between"}
        </Label>
      </>
    ),
  };
}

/** The 1922 apparatus, what classical physics expected on the screen, and what arrived. */
export function SternGerlachScreen() {
  return (
    <Figure
      panel
      caption="The 1922 apparatus, with the screen as expected and as found. The beam passes a nearly round hole and then the slit. Not to scale: the beam heights are exaggerated, and the two curved traces, only 0.2 mm apart, are drawn here as two spots."
      credit={
        <>
          Dimensions from B. Friedrich and D. Herschbach,{" "}
          <a href={SOURCE} className="underline">
            Physics Today 56 (12), 53 (2003)
          </a>
          .
        </>
      }
    >
      <FigureCanvas
        label="Side view of the Stern-Gerlach apparatus. Silver atoms leave an oven, pass a nearly round hole, then a slit 0.03 mm wide and a magnet 3.5 cm long, and reach a screen where the beam has split into an upper and a lower trace 0.2 mm apart. A section through the magnet shows a knife-edged north pole above a grooved south pole, with the field stronger at the top. Classical physics predicted one continuous band on the screen. The atoms made two separate spots."
        draw={draw}
      />
    </Figure>
  );
}
