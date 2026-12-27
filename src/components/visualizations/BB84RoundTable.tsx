"use client";

import { useState, type ReactNode } from "react";
import { Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";

type Basis = "Z" | "X";
type Bit = 0 | 1;

/** Every random choice made for one qubit. Eve's are drawn whether or not she
 *  is listening, so switching her on changes nothing else in the round. */
type Draw = {
  aliceBit: Bit;
  aliceBasis: Basis;
  bobBasis: Basis;
  eveBasis: Basis;
  /** Eve's result if her basis is not Alice's. */
  eveCoin: Bit;
  /** Bob's result if his basis is not the one the qubit arrives in. */
  bobCoin: Bit;
};

function drawRound(length: number, random: () => number): Draw[] {
  const bit = (): Bit => (random() < 0.5 ? 0 : 1);
  const basis = (): Basis => (random() < 0.5 ? "Z" : "X");
  return Array.from({ length }, () => ({
    aliceBit: bit(),
    aliceBasis: basis(),
    bobBasis: basis(),
    eveBasis: basis(),
    eveCoin: bit(),
    bobCoin: bit(),
  }));
}

/** A small seeded generator (mulberry32), so the server and the browser draw the
 *  same first round. Later rounds use Math.random. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A first round with 7 kept positions, 2 of them wrong once Eve listens. */
const FIRST_SEED = 29;

/**
 * Intercept-resend for one qubit. A measurement in the basis the qubit was
 * prepared in returns the prepared bit; in the other basis it is a fair coin,
 * and the qubit goes on in that basis.
 */
function send(q: Draw, eveActive: boolean) {
  const eveResult = q.eveBasis === q.aliceBasis ? q.aliceBit : q.eveCoin;
  const basis = eveActive ? q.eveBasis : q.aliceBasis;
  const bit = eveActive ? eveResult : q.aliceBit;
  const bobResult = q.bobBasis === basis ? bit : q.bobCoin;
  const kept = q.aliceBasis === q.bobBasis;
  return { ...q, eveResult, bobResult, kept, isError: kept && bobResult !== q.aliceBit };
}

type Column = ReturnType<typeof send>;

const cell = "border-t border-rule px-0.5 py-1.5 text-center";

function Table({ columns, from, eveActive }: { columns: Column[]; from: number; eveActive: boolean }) {
  const rows: { label: string; render: (c: Column) => ReactNode }[] = [
    { label: "Alice bit", render: (c) => c.aliceBit },
    { label: "Alice basis", render: (c) => c.aliceBasis },
    ...(eveActive
      ? [
          {
            label: "Eve basis",
            render: (c: Column) =>
              c.eveBasis === c.aliceBasis ? (
                c.eveBasis
              ) : (
                <>
                  <span className="underline decoration-2 underline-offset-4">{c.eveBasis}</span>
                  <span className="sr-only">, not Alice&rsquo;s basis</span>
                </>
              ),
          },
          { label: "Eve reads", render: (c: Column) => c.eveResult },
        ]
      : []),
    { label: "Bob basis", render: (c) => c.bobBasis },
    { label: "Bob reads", render: (c) => c.bobResult },
  ];
  return (
    <table className="w-full table-fixed border-b border-ink font-serif text-t2">
      <colgroup>
        <col className="w-24" />
        {columns.map((_, i) => (
          <col key={i} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className="py-1 text-left font-sans text-t1 font-semibold">
            Qubit
          </th>
          {columns.map((_, i) => (
            <th key={i} scope="col" className="py-1 text-center font-sans text-t1 font-normal text-ink-2">
              {from + i + 1}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row" className={`${cell} text-left font-sans text-t1 font-normal whitespace-nowrap`}>
              {row.label}
            </th>
            {columns.map((c, i) => (
              <td key={i} className={cell}>
                {row.render(c)}
              </td>
            ))}
          </tr>
        ))}
        <tr>
          <th scope="row" className="border-t border-ink py-1.5 text-left font-sans text-t1 font-semibold">
            Key
          </th>
          {columns.map((c, i) => (
            <td key={i} className="border-t border-ink px-0.5 py-1 text-center font-semibold">
              {!c.kept ? (
                <>
                  <span aria-hidden className="font-normal text-ink-2">
                    –
                  </span>
                  <span className="sr-only">discarded, bases differ</span>
                </>
              ) : c.isError ? (
                // An error is a solid ink square around its digit.
                <>
                  <span className="inline-block min-w-6 bg-ink px-1 text-page">{c.bobResult}</span>
                  <span className="sr-only">, error, not Alice&rsquo;s bit</span>
                </>
              ) : (
                c.bobResult
              )}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

/**
 * A round of simulated BB84 qubits, one column per qubit: Alice's bit and basis,
 * Eve's when she is listening, Bob's basis and result, and the sifted key. The
 * error rates come out of the measurement rule in `send`, never typed in.
 */
export function BB84RoundTable({
  numQubits = 14,
  ariaLabel,
}: {
  numQubits?: number;
  ariaLabel: string;
}) {
  const [eve, setEve] = useState<"off" | "on">("off");
  const [round, setRound] = useState<Draw[]>(() => drawRound(numQubits, seeded(FIRST_SEED)));
  const eveActive = eve === "on";
  const columns = round.map((q) => send(q, eveActive));

  const kept = columns.filter((c) => c.kept);
  const errors = kept.filter((c) => c.isError).length;
  const rate = kept.length ? Math.round((errors / kept.length) * 100) : 0;
  const half = Math.ceil(numQubits / 2);

  return (
    <Figure panel className="not-prose">
      <div className="@container">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Segmented
          label="Eve"
          options={[
            { value: "off", label: "Eve not listening" },
            { value: "on", label: "Eve intercepts" },
          ]}
          value={eve}
          onChange={setEve}
          className="w-full max-w-sm"
        />
        <button type="button" className="btn" onClick={() => setRound(drawRound(numQubits, Math.random))}>
          New round
        </button>
      </div>

      <div
        tabIndex={0}
        role="group"
        aria-label={ariaLabel}
        className="mt-5 overflow-x-auto"
      >
        {/* Fourteen columns where there is room, else two tables of seven. */}
        <div className="hidden @min-[40rem]:block">
          <Table columns={columns} from={0} eveActive={eveActive} />
        </div>
        <div className="space-y-5 @min-[40rem]:hidden">
          <Table columns={columns.slice(0, half)} from={0} eveActive={eveActive} />
          <Table columns={columns.slice(half)} from={half} eveActive={eveActive} />
        </div>
      </div>

      <div role="status" aria-atomic="true">
        <Readouts
          className="mt-4 max-w-sm"
          items={[
            { label: "Kept after sifting", value: `${kept.length} of ${numQubits}` },
            { label: "Errors among the kept", value: `${errors} of ${kept.length} (${rate}%)` },
          ]}
        />
      </div>
      <p className="small mt-3">
        A dash is a discarded position. A digit in a solid square is an error.
        {eveActive ? " An underlined basis is one where Eve chose differently from Alice." : ""}
      </p>
      </div>
    </Figure>
  );
}
