/**
 * One word for many: how a listed phrase reaches an answer that says the same
 * thing in other words.
 *
 * `conceptual.ts` first looks for a phrase as written. Where that finds
 * nothing, phrase and answer are both read here as a short list of ideas
 * ("the speedup disappears" and "the advantage is gone" are both ADVANTAGE
 * GONE), and the phrase counts if its ideas stand close together in one clause
 * of the answer, with the same negation. They keep their order unless one of
 * them is a quality ("same amplitudes", "the amplitudes are the same").
 *
 * Direction is never lost: MORE and LESS, SAME and DIFFERENT, CERTAIN and
 * UNSURE are different words, and a "not" either turns a word into its
 * opposite (`AFTER_NOT`) or stays in the list as NOT.
 */

/**
 * Words that may stand for each other beside another word of the phrase, but
 * that are too common to be a whole phrase. Members are compared by root, so
 * one form of a regular word is enough; several words are one member.
 */
const COMMON = `
SAME: same, equal, equally, identical, identically, equivalent, constant, unchanged, preserve, conserve, invariant, stay, remain, keep, untouched, unaffected, agree, match, coincide
DIFFERENT: different, differ, distinct, unequal, disagree, mismatch
CHANGE: change, alter, vary, affect, modify, influence
MORE: more, great, greater, larger, large, bigger, big, higher, high, above, exceed, increase, rise, raise, grow, go up, climb, extra, additional
LESS: less, lower, low, smaller, small, tiny, below, fewer, decrease, drop, fall, fell, shrink, shrank, reduce, go down, come down, decline, beneath, negligible
TOP: most, maximum, max, maximal, maximize, maximise, largest, biggest, highest, greatest, peak
BOTTOM: minimum, min, minimal, minimize, minimise, lowest, smallest, least
ZERO: 0, zero
VANISH: vanish
GONE: disappear, gone, lose, lost, destroy, kill, erase, wipe out, drop out, cancel, remove
VALUE: value, result, outcome, answer, reading, output
CHANCE: probability, chance, odds, likelihood, likely, probable, common
ONLY: only, just, merely, solely, alone, purely, nothing but
ALL: all, every, everything
WHOLE: entire, whole, full, complete
TWO: 2, two
ONE: 1, one, single, unity
HALF: 1/2, half, halve, 0.5, .5, 50 percent, 50
KNOW: know, known, knew, learn, tell, find out
SHOW: prove, proof, proven, show, shown, establish, demonstrate, evidence, guarantee, imply
NEED: need, require, must, have to, has to
USE: use, useful, help, benefit, practical, application
UNKNOWN: unknown, ignorant, ignorance
LEAVE: leave, left
START: start, begin, initial, initially
PART: part, piece, portion, component
REPEAT: repeat, rerun, again
SEE: observe, see, seen, detect, detectable, measure, measurement, measurable, experiment, test, look
STATE: state, vector, wavefunction, wave function
NORM: norm, length, magnitude, modulus
COMBINE: sum, mix, combination, superposition, add, combine
SWAP: swap, flip, reverse, exchange, interchange, switch, trade places
FAST: fast, faster, quick, quickly, speed, efficient, efficiently
SLOW: slow, slower, slowly, inefficient
HARD: hard, difficult, tough, intractable, expensive, costly
EASY: easy, easier, simple, simpler, cheap
WORK: work, hold, valid, apply
ALLOW: allow, legal, permit
POSITIVE: positive
NEGATIVE: negative
CURRENT: current, flux, flow
WIDTH: width, thickness, thick, thicker, thicken, wide, wider
WALL: wall, barrier
COST: cost, overhead, price
ERROR: error, mistake, fault, noise
BECOME: become, into, turn into
DECAY: decay, die off, die out, die away, fade, fade away, damp
CERTAIN: certain, certainty, sure, definite, deterministic, predictable
DEPEND: depend, rely
INDEPENDENT: independent, regardless, irrespective, no matter, whatever
`;

/** Words particular enough to be a whole phrase on their own. */
const SPECIFIC = `
ADVANTAGE: advantage, speedup, speed up
COMPUTER: normal computer, ordinary computer, regular computer, conventional computer, classical computer, laptop, normal machine, ordinary machine, classical machine
SIMULATE: simulate, simulation, numerical, numerics, numerically, computer experiment
ENTANGLED: entangle, entanglement, tangle
ROTATE: rotate, rotation, turn
OSCILLATE: oscillate, oscillation, oscillatory, up and down, go up and down, wiggle
PERIOD: period, periodic, repeating pattern, repeat itself
CONTINUOUS: continuous, continuously, continuum, smooth, smoothly
DISCRETE: discrete, quantize, quantise
TRACE: trace, tr, trace out
RANDOM: random, randomly, unpredictable, probabilistic, by chance
UNSURE: uncertain, unsure, ambiguous, inconclusive
SIGNAL: signal, signaling, signalling, communicate, superluminal
ASYMPTOTIC: asymptotic, asymptotically, in long run, eventually
DISTINGUISH: distinguish, distinguishable, tell apart, tell them apart, tell difference, tell which, discriminate, differentiate
INDISTINGUISHABLE: indistinguishable
NONZERO: nonzero, non zero
NONNEGATIVE: nonnegative, non negative
FAIL: fail, invalid, break, break down, fall apart
INTEGER: integer, whole number
INTERFERE: interfere, interference
EVEN: 50/50, 50 50, fifty fifty, half half, half and half, coin flip, coin toss, equally likely, equal probability, equal chance
ATLEAST: at least, >=
ATMOST: at most, <=
UNSEEN: unobservable, undetectable, unmeasurable, invisible
TRIAL: trial state, initial state, starting state, input state, starting guess, initial guess, trial wavefunction
SPACED: evenly spaced, equally spaced, equal spacing, equal gap, same gap, same spacing, uniformly spaced
INFINITE: infinite, infinitely, infinity, forever, diverge, blow up, unbounded
COHERENCE: coherence, off diagonal, off diagonal term, off diagonal element
AVERAGE: average, mean value, expectation value, expected value, expectation
ORTHOGONAL: orthogonal, perpendicular
NORMALIZED: normalize, normalise, normalization, normalisation
EIGENSTATE: eigenstate, energy state, energy eigenstate, eigenvector, stationary state, eigenfunction
SQUARED: squared, square
`;

/** What a word becomes behind "not". Anything else keeps its NOT. */
const AFTER_NOT: Record<string, string> = {
  SAME: "DIFFERENT",
  DIFFERENT: "SAME",
  CHANGE: "SAME",
  MORE: "ATMOST",
  LESS: "ATLEAST",
  ZERO: "NONZERO",
  VANISH: "NONZERO",
  CERTAIN: "UNSURE",
  DEPEND: "INDEPENDENT",
  DISTINGUISH: "INDISTINGUISHABLE",
  WORK: "FAIL",
  FAIL: "WORK",
  NEGATIVE: "NONNEGATIVE",
  SEE: "UNSEEN",
  KNOW: "UNKNOWN",
};

/** Words that turn a claim around. One of these between the ideas of a phrase,
 *  and not itself in the phrase, makes it a different claim. */
const TURNING = new Set(
  (
    "NOT SAME DIFFERENT CHANGE MORE LESS TOP BOTTOM ATLEAST ATMOST ONLY FAIL INDEPENDENT NEGATIVE POSITIVE " +
    "than except unless befor after until"
  ).split(" ")
);

const NEGATIONS = new Set(
  "not no never without nor neither none nobody nothing noone impossible unable cannot hardly lack".split(" ")
);

const ARTICLES = new Set("a an the its their your his her our this these those".split(" "));

/** Grammar, and verbs that say nothing by themselves. */
const LIGHT = new Set(
  (
    "that it them they he she you we i is are was were be been being am do does did done have has had having can " +
    "could will would shall should may might of to in on at by for with as from so then there here very really " +
    "actually also too quite such some if when who about get got give given make made come came exactly simply always longer ="
  )
    .split(" ")
    .map(root)
);

/** Words that keep two halves of a clause apart: each counts as an idea. */
const SPACERS = new Set(["and", "or", "which", ","]);

/** Families that say how something is, and not what. A phrase of these alone
 *  ("keep everything", "still the same") says too little to be reworded. */
const QUALITIES = new Set(
  (
    "SAME DIFFERENT CHANGE MORE LESS TOP BOTTOM ZERO VANISH GONE NONZERO ONLY ALL WHOLE TWO ONE HALF NEED WORK " +
    "ALLOW FAIL DEPEND INDEPENDENT ATLEAST ATMOST BECOME still"
  ).split(" ")
);

/** A phrase with one of these is half a sentence ("gets one when") or hangs on
 *  a verb that the ideas leave out ("amplitudes have a phase"). */
const NOT_REWORDED = /\b(when|if|ha(ve|s)(?! to)|gets?|makes?)\b/;

/** The qualities that say the contrary of one in the phrase. Right in front of
 *  its noun, one of these takes the noun: "a different calculation that gives
 *  the same number" is not "same calculation". */
const CONTRARY: Record<string, string[]> = {
  SAME: ["DIFFERENT", "CHANGE"],
  DIFFERENT: ["SAME"],
  CHANGE: ["SAME"],
  MORE: ["LESS", "BOTTOM"],
  LESS: ["MORE", "TOP"],
  TOP: ["BOTTOM", "LESS"],
  BOTTOM: ["TOP", "MORE"],
};

/** How many ideas of the answer may stand between those of the phrase. */
const SLACK = 1;
/** How far before the first idea a NOT still reaches it. */
const NOT_REACH = 2;

/** The dictionary form of a regular word: "supplies" -> "supply", "dropped" ->
 *  "drop", "preserved", "preserves" and "preserve" -> "preserv". */
function root(word: string): string {
  let out = word;
  if (/^[a-z]{2,}i(es|ed)$/.test(out)) return `${out.slice(0, -3)}y`;
  if (out.length > 5 && out.endsWith("ing")) out = out.slice(0, -3);
  else if (out.length > 4 && /e[ds]$/.test(out)) out = out.slice(0, -2);
  else if (out.length > 3 && /[^s]s$/.test(out)) out = out.slice(0, -1);
  if (out !== word && /([b-df-hj-km-np-rtv-z])\1$/.test(out)) out = out.slice(0, -1);
  return out.length > 3 && out.endsWith("e") ? out.slice(0, -1) : out;
}

const LONGEST_MEMBER = 4;
const familyOf = new Map<string, string>();
for (const line of (COMMON + SPECIFIC).split("\n")) {
  const [name, members] = line.split(": ");
  for (const member of members?.split(", ") ?? []) {
    familyOf.set(member.split(" ").filter((word) => !ARTICLES.has(word)).map(root).join(" "), name);
  }
}
const TOO_COMMON = new Set([...COMMON.matchAll(/^[A-Z]+/gm)].map(([name]) => name));

export type Idea = {
  /** A family name in capitals, NOT, or the root of a word in no family. */
  word: string;
  /** Where it starts in the text. */
  at: number;
  /** Its distance from the start, counted in ideas; a clause break is far. */
  place: number;
};

const CLAUSE_BREAK = 100;
const TOKEN = /\|[^|<>\s]{1,6}>|\^2(?!\d)|\d*\.\d+|\d+\/\d+|[a-z0-9]+(?:_[a-z0-9]+)?|>=|<=|!=|[=,^]|[.;:!?\n—](?=\s|$)/g;
const CLAUSE_WORDS = new Set(
  "but however whereas while although though instead rather so because since therefore hence thus".split(" ")
);
/** Operators that are read as words. */
const SPOKEN: Record<string, string> = { "!=": "different", "^2": "squared" };

/** The ideas of a text in canonical, contraction-expanded notation. */
export function readIdeas(text: string): Idea[] {
  const tokens: { word: string; at: number }[] = [];
  for (const { 0: word, index } of text.matchAll(TOKEN)) {
    if (!ARTICLES.has(word)) tokens.push({ word: SPOKEN[word] ?? word, at: index });
  }

  const ideas: Idea[] = [];
  let place = 0;
  for (let i = 0; i < tokens.length; ) {
    let length = Math.min(LONGEST_MEMBER, tokens.length - i);
    let family: string | undefined;
    for (; length > 0 && !family; length -= 1) {
      family = familyOf.get(
        tokens
          .slice(i, i + length)
          .map(({ word }) => root(word))
          .join(" ")
      );
    }
    const { word, at } = tokens[i];
    i += family ? length + 1 : 1;
    if (!family && NEGATIONS.has(word)) family = "NOT";
    if (!family && (/^[.;:!?\n—]$/.test(word) || CLAUSE_WORDS.has(word))) place += CLAUSE_BREAK;
    else if (!family && SPACERS.has(word)) place += 1;
    else if (family || !LIGHT.has(root(word))) {
      const last = ideas[ideas.length - 1];
      const turned = family && last?.word === "NOT" && place - last.place === 1 ? AFTER_NOT[family] : undefined;
      if (turned) last.word = turned;
      else ideas.push({ word: family ?? root(word), at, place: place++ });
    }
  }
  return ideas;
}

/** `inOrder`: the ideas must come in the order of the phrase. */
type Wanted = { words: string[]; negative: boolean; inOrder: boolean };
const phraseCache = new Map<string, Wanted | undefined>();

/** The ideas a phrase asks for; nothing where they are too few or too common. */
function phraseIdeas(phrase: string, expand: (text: string) => string): Wanted | undefined {
  if (!phraseCache.has(phrase)) {
    const text = expand(phrase);
    const all = readIdeas(text).map(({ word }) => word);
    // "Same amplitudes" and "the amplitudes are the same" are one claim. Symbols
    // and comparisons mean something else the other way round, and so does a
    // phrase without a quality in it: "collapse follows measurement".
    const inOrder =
      all.some((word) => word === "than" || /[\d_|^]/.test(word) || word.length < 3) ||
      !all.some((word) => QUALITIES.has(word));
    const stated = all.filter((word) => word !== "NOT");
    const words = inOrder ? stated : [...new Set(stated)];
    const negative = all.includes("NOT");
    // A phrase of one idea has to be that idea and no more: "so quantized" was
    // written to say more than "quantized".
    const usable =
      (words.length > 1 && words.some((word) => !QUALITIES.has(word))) ||
      (words.length === 1 && !TOO_COMMON.has(words[0]) && (negative || familyOf.has(text.split(" ").map(root).join(" "))));
    phraseCache.set(phrase, usable && !NOT_REWORDED.test(text) ? { words, negative, inOrder } : undefined);
  }
  return phraseCache.get(phrase);
}

/** A list may hold the beginning of a word ("sinusoid"). */
const fits = (idea: string, wanted: string) =>
  idea === wanted ||
  (idea === "VANISH" && (wanted === "ZERO" || wanted === "GONE")) ||
  (wanted === "VANISH" && (idea === "ZERO" || idea === "GONE")) ||
  (wanted.length > 3 && /^[a-z]/.test(wanted) && idea.startsWith(wanted));

/** Does some clause of the answer hold every idea of the phrase, close
 *  together, and deny it exactly when the phrase does? A phrase with one of the
 *  `asWritten` words in it is left to the literal match. */
export function familyMatches(
  ideas: Idea[],
  phrase: string,
  expand: (text: string) => string,
  asWritten: string[] = []
): boolean {
  const wanted = phraseIdeas(phrase, expand);
  if (!wanted || asWritten.some((word) => wanted.words.includes(readIdeas(word)[0]?.word))) return false;
  return ideas.some((_, start) => matchesFrom(ideas, start, wanted));
}

function matchesFrom(ideas: Idea[], start: number, { words, negative, inOrder }: Wanted): boolean {
  const open = [...words];
  const first = ideas[start].place;
  // Two ideas the other way round, or a quality in front of its noun, have to
  // touch: "a bigger grid the stabilizer" is not "bigger stabilizer".
  const pairTurned = words.length === 2 && !fits(ideas[start].word, words[0]);
  const slack = pairTurned || (words.length === 2 && QUALITIES.has(ideas[start].word)) ? 0 : SLACK;
  const before = ideas[start - 1];
  const taken =
    before !== undefined &&
    first - before.place === 1 &&
    !QUALITIES.has(ideas[start].word) &&
    words.some((word) => CONTRARY[word]?.includes(before.word));
  if (taken) return false;
  let denied = false;
  for (let i = start; i < ideas.length && ideas[i].place < first + words.length + slack; i += 1) {
    const { word } = ideas[i];
    const hit = open.findIndex((candidate) => fits(word, candidate));
    if (hit === -1 || (inOrder && hit > 0)) {
      if (i === start) return false;
      if (word === "NOT") denied = true;
      else if (TURNING.has(word)) return false;
      continue;
    }
    // Across a comma or "and", a quality with a noun of its own belongs to that
    // noun: "the probabilities and the same relative phase".
    const next = ideas[i + 1];
    const ownNoun =
      i > start && QUALITIES.has(word) && ideas[i].place - ideas[i - 1].place > 1 &&
      next !== undefined && next.place - ideas[i].place === 1 && !QUALITIES.has(next.word) &&
      !open.some((candidate) => fits(next.word, candidate));
    if (ownNoun) return false;
    open.splice(hit, 1);
    if (open.length > 0) continue;
    for (let n = start - 1; n >= 0 && first - ideas[n].place <= NOT_REACH; n -= 1) {
      if (ideas[n].word === "NOT") denied = true;
    }
    return denied === negative;
  }
  return false;
}
