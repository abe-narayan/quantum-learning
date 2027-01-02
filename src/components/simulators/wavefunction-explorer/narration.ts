/**
 * The two sentences under the simulator: what is happening, and one thing to
 * try. Every claim is read off the state on screen. "{ball}" marks where the
 * classical ball's symbol goes.
 */
import { SPECS, wellLevels, type State, type View } from "./model";

export type Moment = {
  state: State;
  view: View;
  /** Nothing has moved yet. */
  start: boolean;
  /** The run is over. */
  end: boolean;
  /** What the main button is called: "Advance" where nothing runs by itself. */
  play: "Play" | "Advance";
  mean: number;
  spread: number;
  near: number;
  far: number;
  meanMomentum: number;
};

export type Words = { sentence: string; tryThis: string };

/** A share as a percentage, never "0.0%" for something that is there or "100.0%" with something missing. */
export function percent(share: number) {
  const value = 100 * share;
  if (value > 0 && value < 0.005) return "<0.01%";
  if (value >= 99.95 && share < 1 - 1e-6) return ">99.9%";
  return `${value > 0 && value < 0.1 ? value.toFixed(2) : value.toFixed(1)}%`;
}

/** A number with a true minus sign and no "-0.0". */
export function fixed(value: number, digits: number) {
  const size = Math.abs(value).toFixed(digits);
  return value < 0 && Number(size) !== 0 ? `−${size}` : size;
}

export function barrierPhase({ near, far, meanMomentum }: Pick<Moment, "near" | "far" | "meanMomentum">) {
  if (1 - near - far > 1e-3) return "crossing";
  // A packet that bounced off is nearly all on the near side, like one that has
  // not arrived. Its direction tells the two apart. The front of a packet can be
  // through a thin barrier before 0.1% is inside it, so `far` cannot.
  return near > 0.9 && meanMomentum > 0 ? "approaching" : "settled";
}

function free({ state, view, start, mean, spread, play }: Moment): Words {
  const { momentum: p, width, center } = state.params;
  const { width: widths, momentum: momenta } = SPECS["free-gaussian"];
  if (view === "momentum") {
    return {
      sentence: `This is the packet sorted by momentum, a bell curve centered on ${fixed(p, 1)}. Nothing pushes on the particle, and the curve never changes.`,
      tryThis:
        width > widths.min
          ? "Make the packet narrower in position and watch this curve get wider."
          : "Make the packet wider in position and watch this curve get narrower.",
    };
  }
  if (view === "real-imaginary") {
    if (p === 0) {
      // A packet wider than this has not spread enough for ripples when its run ends.
      const ripples = width <= 2;
      if (!start && spread < 2.5 * width) {
        return {
          sentence: `With zero momentum, ripples appear only as the packet spreads, and it’s ${fixed(spread / width, 2)} times as wide as it started.`,
          tryThis: ripples ? "Keep going and watch them appear on both sides." : "Make the packet narrower and run it again, because a narrower start spreads faster.",
        };
      }
      return start
        ? {
            sentence: "With zero momentum the packet starts with no ripples.",
            tryThis: ripples
              ? `Press ${play} and watch them appear as it spreads.`
              : `Make the packet narrower, then press ${play} and watch them appear as it spreads.`,
          }
        : { sentence: "Ripples have appeared on both sides, because the parts moving fastest have gotten farthest out.", tryThis: "Set the momentum to 2 and run it again." };
    }
    return start
      ? {
          sentence: `Re ψ and Im ψ ripple with wavelength 2π/|p| = ${fixed((2 * Math.PI) / Math.abs(p), 2)}, a quarter of a wave apart.`,
          tryThis:
            Math.abs(p) < momenta.max
              ? "Give it more momentum, in either direction, and watch the ripples get shorter."
              : "Slow it down and watch the ripples get longer.",
        }
      : {
          sentence: "The ripples at the front are shorter than the ones at the back, because the faster parts of the packet get ahead.",
          tryThis: "Switch back to |ψ|² and see that the hill itself has no ripples.",
        };
  }
  if (start) {
    const moving = p === 0 ? "at rest" : `with momentum ${fixed(p, 1)}`;
    return {
      sentence: `A packet with no forces on it is waiting at x = ${fixed(center, 1)}, ${moving}.`,
      tryThis:
        p === 0
          ? `Press ${play}: its middle stays put while it spreads both ways.`
          : p > 0
            ? `Press ${play} and watch it move right and get wider. A negative momentum sends it left.`
            : `Press ${play} and watch it move left and get wider.`,
    };
  }
  return {
    sentence: `The middle of the packet is at x = ${fixed(mean, 1)}, and it’s ${fixed(spread / width, 2)} times as wide as it started.`,
    tryThis:
      width > widths.min
        ? "Make it narrower and run it again, because a narrower start spreads faster in the long run."
        : "Make it wider and run it again, because a wider start spreads more slowly in the long run.",
  };
}

function barrier(moment: Moment): Words {
  const { state, view, start, end, near, far, play } = moment;
  const { momentum: p, barrierHeight: height } = state.params;
  const ball = (p * p) / 2;
  const over = ball > height;
  const phase = start ? "approaching" : barrierPhase(moment);

  const limits = SPECS.tunneling;
  if (view === "momentum") {
    return phase !== "approaching"
      ? {
          sentence: "Whatever turned back now has negative momentum, on the left, and whatever is still going right has positive momentum.",
          tryThis: p < limits.momentum.max ? "Raise the momentum and run it again." : "Lower the momentum and run it again.",
        }
      : {
          sentence: `This is the packet sorted by momentum, centered on ${fixed(p, 1)}.`,
          // A barrier far below the packet's energy turns less than a fifth of it back.
          tryThis:
            height > 0.6 * ball
              ? `Press ${play} and watch for a second hump at negative momentum.`
              : `Press ${play}. This barrier is low for a packet so fast, and most of it keeps going right.`,
        };
  }
  if (view === "real-imaginary") {
    if (phase === "crossing") {
      return {
        sentence: over
          ? "Inside the barrier the ripples of Re ψ (solid) and Im ψ (dashed) are longer, because less of the energy is kinetic there."
          : "Inside the barrier Re ψ (solid) and Im ψ (dashed) mostly stop rippling and die away.",
        tryThis: end
          ? "Switch back to |ψ|² to see how much has gotten through."
          : "Step forward a few times and watch what comes out on the far side.",
      };
    }
    return {
      sentence: `Re ψ is the solid line and Im ψ the dashed one, and they ripple with a wavelength near 2π/p = ${fixed((2 * Math.PI) / p, 2)}.`,
      tryThis:
        phase === "approaching"
          ? `Press ${play} and look inside the barrier when the wave gets there.`
          : "Drag the time slider back to when the wave is inside the barrier.",
    };
  }
  // With just enough energy the ball comes to rest at the step.
  const stops = ball === height;
  if (phase === "approaching") {
    const reach = over
      ? "enough to get over a barrier of height"
      : stops
        ? "only just enough to reach the top of a barrier of height"
        : "too little to get over a barrier of height";
    return {
      sentence: `A classical ball {ball} with momentum ${fixed(p, 1)} has energy ${fixed(ball, 2)}, ${reach} ${fixed(height, 2)}${over ? " every time" : ""}.`,
      tryThis: start
        ? `The hill shows where the particle is likely to be; its height is not an energy. Press ${play} and see ${
            over ? "whether all of the wave gets over too" : "how much of the wave gets through"
          }.`
        : "Watch what happens when the wave reaches the barrier.",
    };
  }
  if (phase === "crossing") {
    // A wide barrier can still be letting the wave out when the run ends.
    return {
      sentence: end
        ? `${percent(1 - near - far)} of the wave is still inside the barrier and leaking out slowly. So far ${percent(far)} has gotten through and ${percent(near)} is on the near side.`
        : "Part of the wave is inside the barrier right now.",
      tryThis: "Switch to Re, Im to look inside it.",
    };
  }
  if (over) {
    return {
      sentence:
        near < 0.005
          ? `Almost all of the wave, ${percent(far)}, went over with the classical ball {ball}.`
          : `${percent(near)} of the wave is on the near side and ${percent(far)} got through, though the classical ball {ball} went over.`,
      tryThis:
        ball < limits.barrierHeight.max
          ? "Raise the barrier above the ball’s energy and watch what still gets through."
          : "Lower the momentum until the barrier is above the ball’s energy, and watch what still gets through.",
    };
  }
  return {
    sentence:
      far < 5e-4
        ? "Practically none of the wave got through, and the classical ball {ball} bounced off too."
        : `${percent(far)} of the wave got through and ${percent(near)} came back, while the classical ball {ball} ${stops ? "stopped at the barrier" : "bounced"}.`,
    tryThis:
      far < 0.4
        ? // Thinner, because a barrier lowered to the ball's energy lets most through over the top.
          state.params.barrierHalfWidth > limits.barrierHalfWidth.min
          ? // Near the ball's energy one step off a wide barrier can even lower the share; the thinnest raises it.
            `Make the barrier thinner, down to ${fixed(limits.barrierHalfWidth.min, 2)}, and watch how fast the share that gets through rises.`
          : "Drag the top of the barrier down and watch more get through."
        : height < limits.barrierHeight.max
          ? "Raise the barrier and watch how fast the share that gets through falls."
          : "Make the barrier wider and watch how fast the share that gets through falls.",
  };
}

function well({ state, view, start, play }: Moment): Words {
  const { n, m, halfWidth } = state.params;
  const { weight, first, second, only } = wellLevels(state.params);
  const share = Math.round(100 * weight);
  const limits = SPECS["infinite-well"];

  if (only !== null) {
    if (view === "momentum") {
      return {
        sentence:
          only === 1
            ? "Sorted by momentum, the ground state is a single hump around zero."
            : `Sorted by momentum, level ${only} has two tall peaks, because a standing wave is two waves running opposite ways.`,
        // This view has no wall to drag.
        tryThis: "Switch to |ψ|², drag the wall, and come back to see how the spread in momentum changed.",
      };
    }
    if (view === "real-imaginary") {
      return {
        sentence: "Re ψ and Im ψ keep trading places as the phase turns, and |ψ|² doesn’t move at all.",
        tryThis: `Press ${play}, then switch back to |ψ|².`,
      };
    }
    return {
      sentence: `This is level n = ${only}${only === 1 ? ", the ground state," : ""} and its probability never changes, because only the phase of ψ turns.`,
      tryThis:
        n === m
          ? "Pick a different second level m to mix two levels."
          : weight === 1
            ? `Lower the share of level m to slide in some of level ${n}, then press ${play}.`
            : only === 1
              ? "Raise the level n and count the humps."
              : `Count the humps, then raise the share of level m to slide in some of level ${m}.`,
    };
  }

  const period = (2 * Math.PI) / Math.abs(second - first);
  if (view === "momentum") {
    // Levels of the same parity stay symmetric about zero momentum.
    const motion = (n + m) % 2 === 1 ? "shifts back and forth" : "changes shape";
    return {
      sentence: `Levels ${n} and ${m} are mixed, and their momentum distribution ${motion} with the same period as the position one.`,
      tryThis: `Press ${play} and watch it go through one period.`,
    };
  }
  if (view === "real-imaginary") {
    return {
      sentence: `Levels ${n} and ${m} each turn their phase at their own rate, the higher one faster.`,
      tryThis: "Set the share to 0% or 100% and watch a single level turn.",
    };
  }
  return {
    sentence: `Levels ${n} and ${m} are added, ${100 - share}% and ${share}%. Their phases turn at different rates, and the shape repeats every ${fixed(period, 1)} time units, which is 2π divided by the energy gap of ${fixed(Math.abs(second - first), 3)}.`,
    tryThis: start
      ? `Press ${play} and watch the shape move while the energy stays put.`
      : halfWidth > limits.halfWidth.min
        ? "Drag the wall inward and watch the energies go up and the period get shorter."
        : "Drag the wall outward and watch the energies come down and the period get longer.",
  };
}

function coherent({ state, view, start, play }: Moment): Words {
  const { x0, omega } = state.params;
  const farther = Math.abs(x0) < SPECS["harmonic-coherent"].x0.max;
  if (x0 === 0) {
    return {
      sentence: "Released from the middle, the packet sits still. This is the ground state.",
      tryThis: `Drag the starting point away from the middle and press ${play}.`,
    };
  }
  if (view === "momentum") {
    return {
      sentence: "Sorted by momentum, the hill swings too, a quarter of a period out of step with its position.",
      tryThis: `Press ${play}: the momentum passes through zero when the packet is at a turning point.`,
    };
  }
  if (view === "real-imaginary") {
    return {
      sentence: "The ripples are shortest in the middle, where the packet moves fastest, and they’re gone at the turning points.",
      tryThis: farther
        ? "Start it farther out and watch the ripples get shorter."
        : "Start it closer in and watch the ripples get longer.",
    };
  }
  return {
    sentence: `${start ? `Released at x = ${fixed(x0, 2)}, this hill swings` : "This hill swings"} from side to side every 2π/ω = ${fixed((2 * Math.PI) / omega, 2)} without changing shape, like the classical ball {ball}. Its average energy is the ball’s plus the zero-point energy ω/2.`,
    tryThis: farther
      ? "Start it farther out. The swing gets wider and the period stays the same."
      : "Start it closer in. The swing gets narrower and the period stays the same.",
  };
}

function level({ state, view, play }: Moment): Words {
  const { n, omega } = state.params;
  const { max } = SPECS["harmonic-level"].omega;
  if (view === "momentum") {
    return {
      sentence: "Sorted by momentum, this level has the same shape as it does in position.",
      tryThis:
        omega < max
          ? "Raise ω: Δp grows while the shape in position narrows."
          : "Lower ω: Δp shrinks while the shape in position widens.",
    };
  }
  if (view === "real-imaginary") {
    return {
      sentence: "Only the phase turns. Re ψ and Im ψ trade places while |ψ|² stays the same.",
      tryThis: `Press ${play}, then switch back to |ψ|².`,
    };
  }
  return {
    sentence: `This is level n = ${n}${n === 0 ? ", the ground state" : ""}. Its probability stays still while a classical ball {ball} with the same energy swings between the turning points.`,
    tryThis:
      n < 3
        ? "Raise n by one and the energy goes up by ω."
        : omega < max
          ? "Drag the turning point inward to raise ω, and read the wider spacing of the levels off the energy axis, which rescales to fit."
          : "Drag the turning point outward to lower ω, and read the closer spacing of the levels off the energy axis, which rescales to fit.",
  };
}

export function narrate(moment: Moment): Words {
  const { kind } = moment.state;
  if (kind === "free-gaussian") return free(moment);
  if (kind === "tunneling") return barrier(moment);
  if (kind === "infinite-well") return well(moment);
  return kind === "harmonic-coherent" ? coherent(moment) : level(moment);
}
