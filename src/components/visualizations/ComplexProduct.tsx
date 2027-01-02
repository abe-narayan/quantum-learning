import { Figure } from "@/components/figure/Figure";
import { Arrow, ArrowHead, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* Two numbers in polar form, and their product: moduli multiply, angles add. */
const Z1 = { r: 1.5, deg: 30 };
const Z2 = { r: 2, deg: 45 };
const PRODUCT = { r: Z1.r * Z2.r, deg: Z1.deg + Z2.deg };

const px = (value: number) => Math.round(value * 100) / 100;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** `u` is the length of 1 in pixels. */
function Drawing({ width, u, className }: { width: number; u: number; className: string }) {
  const ox = 28;
  const oy = Math.round(3.2 * u) + 12;
  const polar = (r: number, deg: number): Point => [px(ox + r * Math.cos(rad(deg))), px(oy - r * Math.sin(rad(deg)))];
  const tip = ({ r, deg }: { r: number; deg: number }) => polar(r * u, deg);
  const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
  const arcRadius = u * 0.5;

  /* One piece of the angle arc, with its head at the end of the piece. */
  const arc = (from: number, to: number) => {
    const a = polar(arcRadius, from);
    const b = polar(arcRadius, to);
    return (
      <>
        <path d={`M${a}A${arcRadius} ${arcRadius} 0 0 0 ${b}`} fill="none" {...axis} />
        <ArrowHead from={polar(arcRadius, to - 12)} tip={b} />
      </>
    );
  };
  const angle = (deg: number, text: string) => {
    const [x, y] = polar(arcRadius + 22, deg);
    return (
      <Label x={x} y={px(y + 5.5)} anchor="middle" halo="ground">
        {text}
      </Label>
    );
  };

  const named = [
    { z: Z1, name: "z_1", lift: 2 },
    { z: Z2, name: "z_2", lift: 6 },
    { z: PRODUCT, name: "z_1z_2", lift: 2 },
  ];

  return (
    <svg
      className={className}
      width={width}
      height={oy + 30}
      viewBox={`0 0 ${width} ${oy + 30}`}
      role="img"
      aria-label={`The complex plane with three arrows from the origin. z1 has length ${Z1.r} at ${Z1.deg} degrees from the positive real axis and z2 has length ${Z2.r} at ${Z2.deg} degrees. Their product has length ${PRODUCT.r} at ${PRODUCT.deg} degrees. An arc shows the ${Z1.deg} degrees of z1 followed by the ${Z2.deg} degrees of z2.`}
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      <line x1={ox - 12} y1={oy} x2={ox + 2.35 * u} y2={oy} {...axis} />
      <line x1={ox} y1={oy + 8} x2={ox} y2={oy - 3.2 * u} {...axis} />
      <Label x={ox + 2.35 * u + 6} y={oy + 5.5}>
        Re
      </Label>
      <Label x={ox + 8} y={oy - 3.2 * u + 8}>
        Im
      </Label>
      {[1, 2].map((n) => (
        <g key={n}>
          <line x1={ox + n * u} y1={oy - TICK_LENGTH / 2} x2={ox + n * u} y2={oy + TICK_LENGTH / 2} {...axis} />
          <Tex x={ox + n * u} y={oy + 22} anchor="middle">
            {String(n)}
          </Tex>
        </g>
      ))}
      {[1, 2, 3].map((n) => (
        <g key={n}>
          <line x1={ox - TICK_LENGTH / 2} y1={oy - n * u} x2={ox + TICK_LENGTH / 2} y2={oy - n * u} {...axis} />
          <Tex x={ox - 8} y={oy - n * u + 6} anchor="end">
            {n === 1 ? "i" : `${n}i`}
          </Tex>
        </g>
      ))}

      {arc(0, Z1.deg)}
      {arc(Z1.deg, PRODUCT.deg)}
      {angle(Z1.deg / 2, `${Z1.deg}°`)}
      {angle(Z1.deg + Z2.deg * 0.6, `${Z2.deg}°`)}

      {named.map(({ z, name, lift }) => {
        const to = tip(z);
        return (
          <g key={name}>
            <Arrow from={[ox, oy]} to={to} />
            <Tex x={to[0] + 8} y={to[1] - lift} halo="ground">
              {name}
            </Tex>
            <Label x={to[0] + 8} y={to[1] - lift + 20} halo="ground">
              {`length ${z.r}, ${z.deg}°`}
            </Label>
          </g>
        );
      })}
    </svg>
  );
}

export function ComplexProduct() {
  return (
    <Figure
      className="not-prose @container"
      caption={`Multiplying z₁ by z₂: the lengths multiply, ${Z1.r} × ${Z2.r} = ${PRODUCT.r}, and the angles add, ${Z1.deg}° + ${Z2.deg}° = ${PRODUCT.deg}°. The second arc is the angle of z₂, turned to start at z₁.`}
    >
      <Drawing width={264} u={82} className="mx-auto block @min-[40rem]:hidden" />
      <Drawing width={336} u={116} className="mx-auto hidden @min-[40rem]:block" />
    </Figure>
  );
}
