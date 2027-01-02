import type { NumericProblem } from "@/lib/problems/types";

/* Readings on zinc: frequency in Hz, stopping voltage in V. */
const LOW = { f: 12e14, volts: 0.65 };
const HIGH = { f: 15e14, volts: 1.89 };
const slope = (HIGH.volts - LOW.volts) / (HIGH.f - LOW.f);

export const planckConstantFromStoppingVoltages: NumericProblem = {
  meta: {
    slug: "planck-constant-from-stopping-voltages",
    title: "Planck’s Constant from a Zinc Plate",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["photoelectric-effect", "planck-constant"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"],
  },
  question: {
    type: "numeric",
    prompt:
      "A zinc plate is lit with ultraviolet light. At $12.0\\times10^{14}$ Hz the stopping voltage is 0.65 V, and at $15.0\\times10^{14}$ Hz it is 1.89 V. What value of Planck's constant do these two readings give, in units of $10^{-34}$ J s? Use $e = 1.602\\times10^{-19}$ C.",
    inputHint: "the number in front of 10⁻³⁴ J s",
  },
  answer: {
    type: "numeric",
    value: (slope * 1.602e-19) / 1e-34, // e as the prompt gives it
    tolerance: 0.03,
    incorrectFeedback:
      "The stopping voltage against the frequency is a straight line of slope $h/e$. Find the slope from the two readings, then multiply by $e$.",
    nearMisses: [
      { value: 4.13, tolerance: 0.02, feedback: "$4.13\\times10^{-15}$ V s is the slope, $h/e$. Multiply it by the charge of the electron to get $h$ in joule seconds." },
      { value: 2.02, tolerance: 0.02, feedback: "This divides one voltage by one frequency. The line does not pass through the origin, because the work function shifts it down, so the slope needs the difference between the two readings." },
      { value: 0.87, tolerance: 0.02, feedback: "This divides one voltage by one frequency. The line does not pass through the origin, because the work function shifts it down, so the slope needs the difference between the two readings." },
      { value: 6.62e-34, tolerance: 1e-35, feedback: "The value is right. Here only the number in front of $10^{-34}$ is asked for." },
    ],
  },
  hints: [
    { text: "Write Einstein's equation for the stopping voltage: $eV_{\\text{stop}} = hf - W$. The work function is unknown, and it is the same in both readings." },
    { text: "Subtract one reading from the other. The work function drops out, and the change in voltage is $h/e$ times the change in frequency." },
    { text: "The voltage changes by 1.24 V while the frequency changes by $3.0\\times10^{14}$ Hz. Divide, then multiply by $e$." },
  ],
  solution: {
    steps: [
      {
        description: "Subtracting the two equations removes the work function:",
        latex: "\\begin{aligned} \\frac{h}{e} &= \\frac{1.89\\text{ V}-0.65\\text{ V}}{(15.0-12.0)\\times10^{14}\\text{ Hz}} \\\\ &= 4.13\\times10^{-15}\\text{ V s} \\end{aligned}",
      },
      {
        description: "Multiply by the charge of the electron:",
        latex: "\\begin{aligned} h &= (4.13\\times10^{-15}\\text{ V s}) \\\\ &\\quad\\times(1.602\\times10^{-19}\\text{ C}) \\\\ &= 6.62\\times10^{-34}\\text{ J s} \\end{aligned}",
      },
    ],
    finalAnswer: "$h = 6.62\\times10^{-34}$ J s, within 0.1% of the exact value $6.62607015\\times10^{-34}$ J s.",
  },
  explanation: {
    correctIdea: "The slope of stopping voltage against frequency is $h/e$, for every metal.",
    whyCorrect:
      "The work function moves the whole line down by the same amount at every frequency, so it cancels in the difference. That is why $h$ can be found without knowing $W$.",
    whyWrong: [
      "Dividing a single voltage by its frequency treats the line as if it started at the origin. It starts at the threshold frequency.",
      "Stopping at $4.13\\times10^{-15}$ V s gives $h/e$, which is the same number as $h$ in electronvolt seconds.",
    ],
  },
};
