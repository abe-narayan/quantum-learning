import type { CurrentQuantumEntryBody } from "./types";
import type { CurrentQuantumSlug } from "./metaRegistry";

/**
 * Prose and sources for the Current Quantum list, keyed by the slugs in
 * `metaRegistry.ts`. SERVER-ONLY: `clientBoundary.test.ts` fails if a client
 * component can reach this file.
 *
 * To add an entry, open the primary source, check every number and date
 * against it, then add the meta and the body and move
 * `CURRENT_QUANTUM_CHECKED` in `registry.ts`. An entry changed from a source
 * after that day gets `updated`.
 *
 * The page shows the first two sentences of a summary and folds the rest, so
 * those two carry the result. `whyThisMatters` also appears under its lesson,
 * so it has to read on its own there.
 *
 * Dates are the online publication date of a paper, or the date of the
 * announcement where there is no paper.
 */
export const CURRENT_QUANTUM_BODIES: Record<CurrentQuantumSlug, CurrentQuantumEntryBody> = {
  // P. W. Shor, SIAM J. Comput. 26, 1484 (1997); presented at IEEE FOCS, Nov. 1994.
  "shors-algorithm-1994": {
    summary:
      "Peter Shor turned factoring into the problem of finding the period of a function, and the quantum Fourier transform finds periods efficiently. A large enough quantum computer could therefore factor integers in polynomial time, which no known classical method does. RSA encryption depends on factoring being hard. NIST began an eight-year search for replacement standards in 2016, long before any machine could run the algorithm on numbers of the size RSA uses.",
    source: {
      name: "arXiv (SIAM J. Comput. 26, 1997)",
      url: "https://arxiv.org/abs/quant-ph/9508027",
    },
    whyThisMatters:
      "Factoring reduces to finding a period, and the period-finding circuit is the quantum part of Shor’s algorithm. That circuit is why cryptographers started working on replacements for RSA.",
  },
  // D. Bouwmeester et al., Nature 390, 575 (1997).
  "first-quantum-teleportation-1997": {
    summary:
      "Anton Zeilinger’s group in Innsbruck used a pair of entangled photons and a joint (Bell-state) measurement to move an unknown polarization state from one photon onto another. The original photon lost the state in the process, and no copy was made, which keeps the protocol consistent with the no-cloning theorem. It had been proposed in 1993, and the authors report this as its first experimental test. Their measurement picked out only one of the four Bell states, which limited success to a quarter of the attempts at most.",
    source: { name: "Nature", url: "https://www.nature.com/articles/37539" },
    whyThisMatters:
      "The protocol has four steps: share an entangled pair, measure in the Bell basis, send two classical bits and correct. Written as a circuit, it uses three qubits.",
  },
  // L. M. K. Vandersypen et al., Nature 414, 883 (2001).
  "ibm-nmr-factors-15-2001": {
    summary:
      "A team from IBM’s Almaden lab and Stanford used nuclear magnetic resonance on a specially made molecule as a seven-qubit computer. They ran Shor’s algorithm on it and got 15 = 3\u00a0×\u00a05, the first experimental run of the algorithm. The circuit had first been simplified using facts about this particular number. You can factor 15 in your head, but the experiment showed that a long sequence of controlled operations on seven qubits could be carried out on physical hardware.",
    source: { name: "Nature", url: "https://www.nature.com/articles/414883a" },
    whyThisMatters:
      "In Shor’s algorithm only the period finding runs on the quantum computer, and the rest is ordinary arithmetic. For 15 you can follow every step by hand with a = 7.",
  },
  // J. Yin et al., Science 356, 1140 (2017).
  "micius-satellite-entanglement-2017": {
    summary:
      "The Micius satellite made pairs of entangled photons in orbit and sent one photon of each pair to each of two ground stations in China, 1,200\u00a0km apart. Before this, entanglement had been sent only about 100\u00a0km. Measurements at the two stations violated a CHSH Bell inequality by several standard deviations, which shows that the photons were still entangled after crossing the atmosphere.",
    source: { name: "Science", url: "https://www.science.org/doi/10.1126/science.aan3211" },
    whyThisMatters:
      "An ideal Bell state gives S = 2√2. Micius measured a smaller value over 1,200\u00a0km, still above the limit of 2 that any local hidden-variable theory obeys.",
  },
  // F. Arute et al., Nature 574, 505 (2019); F. Pan et al., PRL 129, 090502 (2022).
  "google-sycamore-quantum-supremacy-2019": {
    updated: "2027-01-02",
    summary:
      "Google’s 53-qubit Sycamore chip drew a million samples from a pseudo-random quantum circuit in about 200 seconds, and Google estimated that the best supercomputer of the day would need about 10,000 years for the same job. IBM argued at the time that a better classical method could do it in days, and in 2022 one did it in about 15\u00a0hours on 512 GPUs. It was a tensor-network method by Feng Pan, Keyang Chen and Pan Zhang, which produced a million uncorrelated samples from the same circuit with a fidelity of about 0.0037, higher than Sycamore’s of about 0.002 (Phys. Rev. Lett. 129, 090502). Sycamore did sample from its circuit. The claim that no classical computer could keep up did not survive.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-019-1666-5" },
    whyThisMatters:
      "Sycamore’s claim of advantage rested on an estimate of what the job would cost a classical computer. A better classical algorithm can lower such an estimate, as happened here.",
  },
  // NobelPrize.org press release, 4 Oct. 2022.
  "nobel-prize-2022-bell-tests": {
    summary:
      "John Clauser, Alain Aspect and Anton Zeilinger shared the 2022 Nobel Prize in Physics for experiments with entangled photons. Clauser ran the first practical Bell test in the 1970s. In the 1980s Aspect closed a major loophole by switching the measurement settings while the photons were already in flight. Zeilinger pushed the methods further, to entanglement swapping and teleportation. Their experiments found correlations that no local hidden-variable theory can produce.",
    source: {
      name: "NobelPrize.org",
      url: "https://www.nobelprize.org/prizes/physics/2022/press-release/",
    },
    whyThisMatters:
      "Any local hidden-variable theory obeys |S| ≤ 2. All three laureates ran experiments on entangled particles that break that limit.",
  },
  // NobelPrize.org press release, 7 Oct. 2025.
  "nobel-prize-2025-circuit-tunneling": {
    summary:
      "John Clarke, Michel Devoret and John Martinis shared the 2025 Nobel Prize in Physics for discovering quantum tunneling and energy quantization on a macroscopic scale, in an electric circuit. In experiments in 1984 and 1985 they showed both effects in a system large enough to hold in the hand. Their circuit was made of superconductors separated by a thin non-conducting layer, a Josephson junction. It started with a current flowing at zero voltage, trapped as if behind a barrier, and it escaped by tunneling, which showed up as a voltage. It also absorbed and emitted energy only in specific amounts.",
    source: {
      name: "NobelPrize.org",
      url: "https://www.nobelprize.org/prizes/physics/2025/press-release/",
    },
    whyThisMatters:
      "A superconducting qubit is a circuit with a Josephson junction, operated in two of its quantized energy levels. These experiments showed that a circuit of this kind has such levels.",
  },
  // Y. Kim et al., Nature 618, 500 (14 June 2023), full text via PMC10266970;
  // J. Tindall et al., arXiv:2306.14887; T. Begušić et al., arXiv:2308.05077.
  "ibm-quantum-utility-2023": {
    summary:
      "On a 127-qubit Eagle processor, IBM-led researchers simulated a two-dimensional transverse-field Ising model with up to 60 layers of two-qubit gates (2,880 CNOTs), and with error mitigation got accurate expectation values where the classical tensor-network methods they compared against broke down. Within two months, two groups had posted classical simulations that matched or beat the processor’s accuracy. They were Joseph Tindall and colleagues (June) and Tomislav Begušić, Johnnie Gray and Garnet Chan (August).",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-023-06096-3" },
    whyThisMatters:
      "The error mitigation here was zero-noise extrapolation. IBM turned the noise up on purpose, using a learned noise model, then extrapolated back to zero, mostly with an exponential fit instead of a straight line.",
  },
  // D. Ganapathy et al. (LIGO O4 Detector Collaboration), Phys. Rev. X 13,
  // 041021 (30 Oct. 2023). L. McCuller led the earlier work, not this paper.
  "ligo-squeezed-light-quantum-sensing-2023": {
    summary:
      "Before their fourth observing run, both LIGO gravitational-wave detectors got a 300-meter filter cavity that makes frequency-dependent squeezed light. Injected into the interferometer, it lowers quantum noise from tens of hertz to several kilohertz, where earlier squeezing helped only at high frequencies. The low-frequency gain raised the detectors’ range by 15–18% compared with no squeezing, which corresponds to up to 65% more astrophysical detections.",
    source: { name: "Physical Review X", url: "https://doi.org/10.1103/PhysRevX.13.041021" },
    whyThisMatters:
      "A squeezed state is narrower in one quadrature and wider in the other, with the product still at the Heisenberg minimum, as Δx and Δp can be. LIGO rotates the squeezing with frequency so that the narrow side faces whichever noise dominates.",
  },
  // D. Bluvstein et al., Nature 626, 58 (online 6 Dec. 2023); arXiv:2312.03982.
  "harvard-quera-logical-qubits-2023": {
    summary:
      "A team from Harvard, MIT and QuEra built a processor from up to 280 rubidium atoms held and moved by optical tweezers. Their largest circuits used 48 logical qubits, encoded in small [[8,3,2]] codes that can detect an error without correcting it, with 228 logical two-qubit gates. Discarding the runs with detected errors gave better results than the bare physical qubits. Because the atoms can be shuttled between storage, entangling and readout zones in the middle of a circuit, the machine can run codes that would be hard to wire up on a fixed grid.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-023-06927-3" },
    whyThisMatters:
      "Optical tweezers hold neutral atoms and rearrange them into 2D and 3D arrays. This experiment moved them between zones while its circuit was running.",
  },
  // NIST news release, 13 Aug. 2024.
  "nist-post-quantum-cryptography-standards-2024": {
    summary:
      "After an eight-year process, NIST published its first three finished standards for cryptography meant to withstand a large quantum computer: FIPS 203 (ML-KEM, for key exchange), FIPS 204 (ML-DSA, for digital signatures) and FIPS 205 (SLH-DSA, a hash-based backup for signatures). None of them rests on factoring or discrete logarithms, the problems Shor’s algorithm solves. The first two are built on lattice problems, and all three are believed to resist both classical and quantum attack.",
    source: {
      name: "NIST",
      url: "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards",
    },
    whyThisMatters:
      "Shor’s algorithm breaks the factoring assumption behind RSA. These standards are meant to replace the schemes it breaks.",
  },
  // R. Acharya et al., Nature 638, 920 (online 9 Dec. 2024); arXiv:2408.13687.
  "google-willow-below-threshold-2024": {
    summary:
      "Google ran surface-code memories on its Willow superconducting processors at code distances 3, 5 and 7. Each step up in distance cut the logical error rate by a factor of 2.14, down to 0.143% per cycle at distance 7 on 101 qubits. That is what “below threshold” means: adding physical qubits makes the logical qubit better. The distance-7 memory also lasted 2.4 times as long as the best physical qubit on the chip.",
    source: { name: "Nature", url: "https://doi.org/10.1038/s41586-024-08449-y" },
    whyThisMatters:
      "A larger grid gives a surface code a larger distance, which protects the logical qubit better when physical errors are below the threshold. Willow measured that, from a 3\u00a0×\u00a03 patch of data qubits up to 7\u00a0×\u00a07.",
  },
  // J. M. Thomas et al., Optica 11, 1700 (20 Dec. 2024); arXiv:2404.10738.
  "northwestern-teleportation-over-internet-fiber-2024": {
    updated: "2027-01-02",
    summary:
      "Prem Kumar’s group at Northwestern teleported the state of a photonic qubit over 30.2\u00a0km of fiber, wound on spools in their laboratory, while the same fiber carried a 400\u00a0Gbps signal from a data transceiver. They put the quantum photons in a different wavelength band from the data and filtered hard to keep out scattered light. The authors report it as the first teleportation over fiber carrying conventional traffic.",
    source: { name: "Optica", url: "https://doi.org/10.1364/OPTICA.540362" },
    whyThisMatters:
      "Photons are the qubits a quantum internet would send. This experiment showed that they can share a fiber with a busy data signal.",
  },
  // IBM Newsroom, 12 Nov. 2025; six-way connectivity and couplers,
  // ibm.com/quantum/blog/path-to-ibm-quantum-starling.
  "ibm-nighthawk-loon-2025": {
    summary:
      "IBM introduced two superconducting chips with different jobs. Nighthawk has 120 qubits joined by 218 tunable couplers in a square lattice and is meant for larger circuits. Loon is a test chip for the hardware that quantum low-density parity-check (qLDPC) codes need, including longer couplers that link distant qubits. IBM also reported decoding qLDPC errors on classical hardware in under 480\u00a0nanoseconds, and said it expected the wider community to confirm the first cases of quantum advantage by the end of 2026.",
    source: {
      name: "IBM Newsroom",
      url: "https://newsroom.ibm.com/2025-11-12-ibm-delivers-new-quantum-processors,-software,-and-algorithm-breakthroughs-on-path-to-advantage-and-fault-tolerance",
    },
    whyThisMatters:
      "Every roadmap has to pay for its logical qubits in physical ones. qLDPC codes need fewer of them than the surface code but longer links, and Loon is IBM’s test of those links.",
  },
  // A. C. Hughes et al., arXiv:2510.17286; IonQ release, 21 Oct. 2025.
  "ionq-record-two-qubit-fidelity-2025": {
    summary:
      "IonQ and its Oxford Ionics team reported a two-qubit gate between trapped ions with an estimated error of 8.4\u00a0×\u00a010⁻⁵, a fidelity above 99.99%, without cooling the ions to their motional ground state. The gate is driven by electronics in place of lasers. The best published trapped-ion figure before it was 99.97%, from Oxford Ionics in 2024. Going from 99.9% to 99.99% cuts the error per gate by a factor of ten, and error correction needs gate errors well below the code’s threshold.",
    source: { name: "arXiv (IonQ)", url: "https://arxiv.org/abs/2510.17286" },
    whyThisMatters:
      "Trapped ions share a vibrational mode, which lets any pair in the chain interact. This gate kept its error below 5\u00a0×\u00a010⁻⁴ with about nine quanta of motion in that mode.",
  },
  // J. S. Bell, Physics Physique Fizika 1, 195 (1964).
  "bell-1964-epr-paradox-inequality": {
    summary:
      "Einstein, Podolsky and Rosen argued in 1935 that quantum mechanics must be incomplete. John Bell answered in 1964 with an inequality that any theory completing it with hidden values, and without faster-than-light influence, has to obey. Quantum mechanics predicts that an entangled pair can break it. That turned an argument about whether particles have definite properties before measurement into something an experiment could test, as Clauser’s did in the 1970s.",
    source: {
      name: "Physics Physique Fizika",
      url: "https://link.aps.org/doi/10.1103/PhysicsPhysiqueFizika.1.195",
    },
    whyThisMatters:
      "Bell’s own inequality assumes perfect anticorrelation when both sides use the same setting, which no real detector gives. The form that experiments test, |S| ≤ 2, is due to Clauser, Horne, Shimony and Holt in 1969.",
  },
  // R. P. Feynman, Int. J. Theor. Phys. 21, 467 (1982); talk given May 1981.
  "feynman-simulating-physics-with-computers-1981": {
    summary:
      "In a talk at a conference at MIT, Richard Feynman pointed out that simulating quantum mechanics on a classical computer seems to need resources that grow exponentially with the number of particles, because the state has exponentially many amplitudes. His proposal was to build a computer out of quantum parts, which could simulate other quantum systems without that cost. Yuri Manin had raised the exponential cost in a 1980 book, but Feynman’s talk, published in 1982, is remembered for launching the subject. In 1996 Seth Lloyd showed that a quantum computer can simulate any quantum system with local interactions, as Feynman had conjectured.",
    source: {
      name: "International Journal of Theoretical Physics",
      url: "https://doi.org/10.1007/BF02650179",
    },
    whyThisMatters:
      "Trotterization turns Feynman’s idea into an algorithm, and its error can be bounded.",
  },
  // A. Kandala et al., Nature 549, 242 (2017).
  "ibm-vqe-beh2-kandala-2017": {
    summary:
      "IBM researchers ran the variational quantum eigensolver on up to six qubits of a superconducting processor. A classical optimizer tuned a circuit built to suit the hardware to find ground-state energies of molecules up to BeH₂, with more than 100 Pauli terms in the Hamiltonian. Earlier experiments had stopped at molecules of hydrogen and helium. Classical computers handle BeH₂ easily, and the measured results agreed with simulations of the noisy device.",
    source: { name: "Nature", url: "https://www.nature.com/articles/nature23879" },
    whyThisMatters:
      "The same loop of preparing a state, measuring its energy and updating the parameters can be followed by hand on a one-qubit Hamiltonian.",
  },
  // Google AI Quantum et al., Science 369, 1084 (2020).
  "google-hartree-fock-chemistry-2020": {
    summary:
      "Google used up to 12 qubits of its Sycamore processor and a circuit of Givens rotations to prepare Hartree-Fock states, for chains of up to 12 hydrogen atoms and for the isomerization of diazene, a chemical reaction. They reduced the errors by discarding runs with the wrong number of electrons and by other corrections of the same kind. The authors report twice the qubits and more than ten times the gates of the largest earlier chemistry experiments. A classical computer can do these calculations, which made them a test of the hardware.",
    source: { name: "Science", url: "https://www.science.org/doi/10.1126/science.abb9811" },
    whyThisMatters:
      "An ansatz decides which states the optimizer can reach. A circuit of Givens rotations reaches the Hartree-Fock states, where each electron moves in the average field of the others.",
  },
  // Y.-A. Chen et al., Nature 589, 214 (2021).
  "china-integrated-quantum-communication-network-2021": {
    summary:
      "A team led by the University of Science and Technology of China (USTC) joined more than 700 fiber key-distribution links, relayed through trusted nodes and covering more than 2,000\u00a0km, to two satellite links through Micius. More than 150 users in four cities and beyond could share quantum keys across a network spanning 4,600\u00a0km. Over a typical satellite pass, keys arrived at an average of 47.8\u00a0kilobits per second, more than 40 times the rate achieved before.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-020-03093-8" },
    whyThisMatters:
      "BB84 makes a shared key between two people, Alice and Bob. This network runs it for many users at once.",
  },
  // D. H. Meyer, P. D. Kunz, K. C. Cox, Phys. Rev. Applied 15, 014053 (2021).
  "army-rydberg-spectrum-analyzer-2021": {
    summary:
      "Researchers at the US Army Research Laboratory coupled a cell of Rydberg atoms to a microwave waveguide and used it as a spectrum analyzer from 0 to 20\u00a0GHz. With an ordinary rabbit-ears antenna attached, it picked up AM and FM radio, Bluetooth and Wi-Fi. A Rydberg atom has one electron in a very large orbit, which makes its energy levels shift strongly in an electric field. That shift can be calculated accurately, and the authors note that such a receiver can serve as an absolute calibration.",
    source: {
      name: "Physical Review Applied",
      url: "https://link.aps.org/doi/10.1103/PhysRevApplied.15.014053",
    },
    whyThisMatters:
      "The huge size of Rydberg states lets neutral atoms make a two-qubit gate. The same sensitivity turns them into a radio receiver.",
  },
  // M. Gong et al., Science 372, 948 (2021).
  "ustc-62-qubit-quantum-walk-2021": {
    summary:
      "A USTC team built an 8\u00a0×\u00a08 array with 62 working superconducting qubits and ran quantum walks on it with one and two walkers. They also programmed a Mach-Zehnder interferometer, where a walker’s path splits in two and recombines, and observed interference fringes. In the free walk the measured spread matched numerical simulations, moving at about 22 sites per microsecond, below the speed limit set by the coupling between neighboring qubits.",
    source: { name: "Science", url: "https://doi.org/10.1126/science.abg7812" },
    whyThisMatters:
      "The Hadamard walk on a line advances in discrete steps with a coin. This experiment ran the continuous-time kind of quantum walk, where the walker hops between coupled qubits on a two-dimensional lattice.",
  },
  // C. M. Knaut et al., Nature 629, 573 (15 May 2024), abstract via PMC11096112.
  "harvard-telecom-quantum-memory-network-2024": {
    updated: "2027-01-02",
    summary:
      "A team at Harvard, with MIT and AWS, built two network nodes, each a silicon-vacancy center in a diamond nanocavity that holds an electron spin and a nuclear spin. After converting the photons to a telecom wavelength, they entangled the nodes through 40\u00a0km spools of fiber and through a 35\u00a0km loop laid under the Boston area. The two nodes themselves sat in separate laboratories 6\u00a0m apart, so the 35\u00a0km is the length of the loop, not a distance between them. The nuclear spins stored the entanglement for about a second.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-024-07252-z" },
    whyThisMatters:
      "Two gates on one chip can make the Bell state (|00⟩ + |11⟩)/√2. Here the qubits that share the entanglement sit in separate devices, which is what a quantum repeater needs.",
  },
  // N. Sekiguchi et al., Phys. Rev. Applied 21, 064010 (5 June 2024);
  // arXiv:2309.04093; Tokyo Tech news 069398.
  "tokyo-tech-diamond-magnetometer-meg-2024": {
    summary:
      "A team at the Tokyo Institute of Technology built a magnetometer from an ensemble of nitrogen-vacancy centers in diamond, defects whose electron spin can be read out with light. For slowly varying fields (5 to 100 Hz) its sensitivity was 9.4\u00a0pT per root hertz, and the sensor head can sit about 1\u00a0mm from what it measures. The aim is magnetoencephalography, which maps the brain’s magnetic fields, at millimeter scale where today’s systems work at centimeters.",
    source: {
      name: "Physical Review Applied",
      url: "https://doi.org/10.1103/PhysRevApplied.21.064010",
    },
    whyThisMatters:
      "T₁ and T₂ come from magnetic resonance: Bloch introduced them for nuclear spins in 1946. In this sensor the long T₂* of about 2\u00a0μs, the coherence time of the whole ensemble of defects with no echo pulse, is one reason it can see such small fields.",
  },
  // Microsoft blog, 3 Apr. 2024; A. Paetznick et al., arXiv:2404.02280.
  "quantinuum-microsoft-reliable-logical-qubits-2024": {
    summary:
      "Microsoft ran its error-correction software on Quantinuum’s trapped-ion processor and encoded four logical qubits in 30 physical qubits. The two companies reported a logical error rate 800 times below the physical rate, reached with post-selection (discarding flagged runs), and more than 14,000 experiments without a single error. They also diagnosed and corrected errors partway through a circuit without disturbing the encoded information.",
    source: {
      name: "Microsoft Azure Quantum Blog",
      url: "https://blogs.microsoft.com/blog/2024/04/03/advancing-science-microsoft-and-quantinuum-demonstrate-the-most-reliable-logical-qubits-on-record-with-an-error-rate-800x-better-than-physical-qubits/",
    },
    whyThisMatters:
      "A strongly protected logical qubit is expected to cost hundreds to thousands of physical qubits. These four used 30 between them, with much weaker protection than a large code gives.",
  },
  // AWS announcement, 27 Feb. 2025; H. Putterman et al., Nature 638, 927.
  "aws-ocelot-cat-qubits-2025": {
    summary:
      "AWS built a chip with five cat qubits, superconducting oscillators whose two logical states sit far apart in phase space. That separation suppresses bit flips strongly and leaves mainly phase flips, which a short repetition code can correct with four extra transmon qubits. In the accompanying Nature paper the logical error per cycle was 1.65% at code distance 5. AWS estimates that the approach could cut the cost of error correction by up to 90%.",
    source: {
      name: "AWS (About Amazon)",
      url: "https://www.aboutamazon.com/news/aws/quantum-computing-aws-ocelot-chip",
    },
    whyThisMatters:
      "Correcting X and Z errors separately is enough to handle any single-qubit error. Ocelot splits the job unevenly: the hardware takes care of X, and a code takes care of Z.",
  },
  // D. Main et al., Nature 638, 383 (online 5 Feb. 2025), abstract via PMC11821536.
  "oxford-distributed-quantum-computing-2025": {
    updated: "2027-01-02",
    summary:
      "An Oxford team linked two trapped-ion modules about 2\u00a0m apart with an optical fiber and used entanglement between them to teleport a controlled-Z gate from one module to the other, with 86% fidelity. They then ran Grover’s search over four items across both modules and found the marked one 71% of the time; an ordinary search allowed one look manages 50%. The idea for scaling up is to join many small modules with light and let teleportation carry the gates.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-024-08404-x" },
    whyThisMatters:
      "State teleportation moves one qubit’s state with shared entanglement, a Bell measurement and two classical bits. Oxford used the same ingredients to move a gate.",
  },
  // M. Liu et al., Nature 640, 343 (online 26 Mar. 2025), abstract via PMC11981928.
  "quantinuum-certified-randomness-2025": {
    summary:
      "A team from JPMorganChase, Quantinuum and U.S. national labs and universities used the 56-qubit Quantinuum H2-1 computer over the internet to make random bits that a client can check. The client sends circuits that are hard to simulate, the quantum computer returns samples quickly, and supercomputers check them afterwards. A classical impostor could not have answered that fast. The checks ran at a combined 1.1\u00a0×\u00a010¹⁸ floating-point operations per second and certified 71,313 bits of entropy, against a restricted class of adversaries and under stated assumptions.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-025-08737-1" },
    whyThisMatters:
      "The protocol leans on the same gap as quantum advantage experiments, circuits that a classical computer can’t simulate in time. A full state-vector simulation doubles its memory with every added qubit.",
  },
  // D. Bluvstein et al., Nature 649, 39 (online 10 Nov. 2025), full text via
  // PMC12727508; arXiv:2506.20661.
  "harvard-quera-96-logical-qubits-2025": {
    summary:
      "The Harvard, MIT and QuEra collaboration used up to 448 rubidium atoms to test the parts of a fault-tolerant computer together: surface-code error correction, logical gates, universal logic by teleportation, and reusing atoms in mid-circuit to clear out accumulated errors. Up to 96 logical qubits of distance 4, held in [[16,6,4]] codes, were active at once. In a four-round surface-code test, the error per round at distance 5 was 2.14 times lower than at distance 3.",
    source: { name: "Nature", url: "https://doi.org/10.1038/s41586-025-09848-5" },
    whyThisMatters:
      "A bigger code helps only when physical errors are below a threshold, and every step up in distance costs more physical qubits. This experiment saw the threshold behavior in neutral atoms.",
  },
  // D-Wave press release, 6 Jan. 2026.
  "dwave-onchip-cryogenic-control-2026": {
    summary:
      "D-Wave bump-bonded a chip of fluxonium qubits to a multilayer control chip that sits next to it in the cold. Multiplexed digital-to-analog converters make each qubit’s control signals there, which saves running a separate wire down from room temperature to every qubit. Key parts of the package were made at NASA’s Jet Propulsion Laboratory. D-Wave says its annealers already run tens of thousands of qubits and couplers from about 200 bias wires this way, and that gate-model qubits can be controlled the same way without losing fidelity. The release gives no fidelity figure.",
    source: {
      name: "D-Wave Quantum Inc.",
      url: "https://www.dwavequantum.com/company/newsroom/press-release/d-wave-demonstrates-first-scalable-on-chip-cryogenic-control-of-gate-model-qubits/",
    },
    whyThisMatters:
      "Every gate is a shaped signal made by classical electronics. D-Wave’s chip moves some of those electronics next to the qubits, where the wiring problem is.",
  },
  // S. Dasu et al., arXiv:2602.22211.
  "quantinuum-helios-iceberg-logical-qubits-2026": {
    summary:
      "Quantinuum researchers ran computations on 48 to 94 logical qubits of the 98-qubit Helios trapped-ion processor and report that the encoded circuits beat the same circuits run on bare qubits. Their largest code, with 94 logical qubits, can detect an error but not correct it, so flagged runs are thrown away. The tests included preparing GHZ states and simulating a 3D XY model of magnetism. The [[k+2, k, 2]] “iceberg” code spends two extra qubits however many logical qubits it holds, and two layers of it reach distance 4, enough to correct a single error. The bet is that ion gates are now good enough for such light codes to pay off.",
    source: { name: "arXiv (Quantinuum)", url: "https://arxiv.org/abs/2602.22211" },
    whyThisMatters:
      "Surface-code plans spend hundreds of physical qubits on each strongly protected logical qubit. Iceberg codes make the opposite trade: dozens of lightly protected ones at almost no extra cost.",
  },
  // A. Paetznick, B. W. Reichardt et al., Nature 654, 349 (online 10 June 2026),
  // abstract via PubMed; Microsoft Quantum blog on the paper.
  "microsoft-quantinuum-carbon-tesseract-nature-2026": {
    summary:
      "The peer-reviewed account of the 2024 announcement and the work after it reports logical error rates 11 to 800 times lower than matched physical circuits on a trapped-ion processor. It uses a 12-qubit code holding two logical qubits and a 16-qubit tesseract color code holding four, with error detection and post-selection. The 800× figure comes from preparing a Bell state: about 0.8% error on physical qubits and 0.001% on logical ones. Repeated rounds of correction did 51 times better than the physical baseline, and circuits reached 12 logical qubits.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-026-10628-y" },
    whyThisMatters:
      "One cycle of error correction measures a syndrome and applies a recovery. This paper runs that cycle again and again in the middle of circuits.",
  },
  // V. Sivak et al., Nature 655, 879 (online 8 July 2026), full text via PMC13391382.
  "google-rl-control-error-correction-2026": {
    summary:
      "Google Quantum AI let a reinforcement-learning agent adjust more than 1,000 control settings on a Willow processor, guided by the error-detection events that error correction already produces. Against deliberately injected drift, this made the logical error rate 2.4 times as stable, or 3.5 times with the decoder steered as well. Fine-tuning an already calibrated chip took about another 20% off the logical error rate of distance-5 codes, and a distance-7 surface code reached 7.72\u00a0×\u00a010⁻⁴ errors per cycle. In simulations up to distance 15, with about 40,000 settings, the agent learned at a speed that did not depend on system size.",
    source: { name: "Nature", url: "https://www.nature.com/articles/s41586-026-10759-2" },
    whyThisMatters:
      "Hardware drifts and has to be recalibrated. Here the recalibration feeds on the error-correction data itself. The experiments restart the memory on every shot, and steering one long computation is still to be done.",
  },
  // IBM Quantum blog on the July 2026 results; arXiv:2607.25941v3 (the blog
  // still has v1's qubit counts), 2607.24937 and 2607.25998. Classical
  // simulations: arXiv:2611.32757, 2612.04039 and 2612.25068.
  "ibm-quantum-advantage-claims-2026": {
    updated: "2027-01-02",
    summary:
      "IBM and its partners reported three experiments on Heron processors that they say go beyond the classical methods they tried. By mid December, preprints had appeared reporting classical simulations of all three. Qedma, with RIKEN and BlueQubit, followed the magnetization of a driven Ising magnet on up to 74 qubits. Algorithmiq and IBM estimated the operator Loschmidt echo, a measure of how much a small disturbance changes an observable that has spread through the system, on 56 qubits, where classical methods disagreed with one another. Researchers at IBM and the University of Chicago sampled a circuit encoded so that errors can be detected. The latest version of their preprint, revised in September, gives the circuit 64 qubits, held in 76 physical ones, and a fidelity of at least 0.349 at 95% confidence. IBM’s announcement, from July, quotes figures from the first version. All three are preprints, and IBM invites classical groups to challenge them through a public Quantum Advantage Tracker.",
    source: { name: "IBM Quantum blog", url: "https://www.ibm.com/quantum/blog/quantum-advantage" },
    preprints: [
      { name: "Qedma", url: "https://arxiv.org/abs/2607.24937" },
      { name: "Algorithmiq", url: "https://arxiv.org/abs/2607.25998" },
      { name: "UChicago", url: "https://arxiv.org/abs/2607.25941" },
      { name: "Qedma, classical simulation", url: "https://arxiv.org/abs/2612.04039" },
      { name: "Algorithmiq, classical simulation", url: "https://arxiv.org/abs/2612.25068" },
      { name: "UChicago, classical simulation", url: "https://arxiv.org/abs/2611.32757" },
    ],
    whyThisMatters:
      "Claims like these can shrink when classical methods improve, as Sycamore’s did. A fair comparison has to say what is faster, than which classical method, and under what assumptions.",
  },
  // X.-Y. Luo et al., arXiv:2504.05660; PRL 137, 070801 (11 Aug. 2026, date
  // from the Crossref record).
  "ustc-420-km-memory-entanglement-2026": {
    summary:
      "A USTC team entangled two quantum memories, each a cloud of atoms, through 420\u00a0km of optical fiber. Both memories were in one laboratory in Hefei, and most of the fiber was coiled. Photons from the memories were converted to a telecom wavelength, where fiber loses little light, and the detection of a single photon announces that the memories are entangled. The chance of success was higher than any direct transmission over that much fiber can reach without repeaters.",
    source: {
      name: "arXiv (Phys. Rev. Lett. 137, 2026)",
      url: "https://arxiv.org/abs/2504.05660",
    },
    whyThisMatters:
      "Two gates make a Bell pair on neighboring qubits. Making one through hundreds of kilometers of fiber takes qubits that can wait and a photon that reports success.",
  },
  // L. Toscani De Col et al., Nature 658, 897 (online 7 Oct. 2026),
  // arXiv:2606.04997; B. Huang et al., Nature 658, 903 (same day),
  // doi:10.1038/s41586-026-11122-1. Atomic clocks: M. C. Marshall et al.,
  // PRL 135, 033201 (2025), arXiv:2504.13071 (3.5e-16 per root second).
  "thorium-229-nuclear-clock-2026": {
    updated: "2027-01-02",
    summary:
      "Atomic clocks count the oscillations of a transition between electron states. A team at TU Wien and Germany’s national metrology institute, PTB, built a clock on a transition inside the thorium-229 nucleus: an ultraviolet laser at 148\u00a0nm is held on the resonance of nuclei in a room-temperature calcium fluoride crystal. Over long averaging times its instability falls as 3\u00a0×\u00a010⁻¹² divided by the square root of the time in seconds, reaching the low 10⁻¹⁴ range in a continuous run, and the authors expect later devices to do several orders of magnitude better. They have already used it to limit some models of dark matter. For now the best atomic clocks are still thousands of times steadier than this one. A second group, in China, published its own thorium clock in the same issue of Nature.",
    source: { name: "Nature", url: "https://doi.org/10.1038/s41586-026-11084-4" },
    whyThisMatters:
      "Holding a laser on resonance is a two-level problem. A drive near the transition frequency moves population between the two levels, and the response peaks at resonance.",
  },
  // A. Pappalardo et al., arXiv:2610.37839 (v2).
  "cat-qubit-rsa-2048-estimate-2026": {
    updated: "2027-01-02",
    summary:
      "A preprint compiles Shor’s algorithm all the way down to a chip layout of cat qubits, superconducting oscillators built so that bit flips are very rare. Assuming a 1\u00a0μs correction cycle, a phase-flip probability of 5\u00a0×\u00a010⁻⁴ and no bit flips at all, factoring a 2048-bit RSA key takes about 23,000 cat qubits and 3.14 days. If instead each cat qubit flips about once an hour, an added distance-3 code against bit flips raises the count to about 45,000. These are design estimates for a machine that has not been built.",
    source: { name: "arXiv", url: "https://arxiv.org/abs/2610.37839" },
    whyThisMatters:
      "Factoring reduces to period finding, and this estimate counts the physical qubits and hours that circuit needs.",
  },
  // Google Quantum AI, Science 394, 870 (19 Nov. 2026); arXiv:2512.02284 (v2).
  "google-magic-square-contextuality-2026": {
    updated: "2027-01-02",
    summary:
      "On a Willow processor, two players sharing two Bell pairs won 98.3% of 900,000 rounds of the magic square game, which classical strategies win at most 8 times in 9. In each round Alice fills a row of a 3\u00a0×\u00a03 table with +1 and −1 and Bob fills a column, and they win if her row multiplies to +1, his column to −1 and both put the same number where the two cross. A referee picks the row and the column at random and tells neither player what the other got, and the two may not communicate. On an ideal machine the shared Bell pairs let them win every time. Here Alice and Bob were neighbors on one chip, two qubits each. The run shows what the processor can do, but unlike a Bell test with distant detectors it does not rule out signals between them. The same Google Quantum AI paper combined measured row and column products in a Bell-Kochen-Specker test and got 5.590\u00a0±\u00a00.008, where values fixed in advance allow at most 4 and quantum mechanics predicts 6. It also ran related tasks on up to 105 qubits.",
    source: { name: "Science", url: "https://doi.org/10.1126/science.aec3042" },
    whyThisMatters:
      "The game is a relative of a Bell test. No list of answers written in advance can do what measuring a shared entangled state does.",
  },
};
