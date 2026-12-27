import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";
import { Callout } from "@/components/mdx/Callout";
import { MathHtml } from "@/lib/math/MathHtml";
import { CodeBlock } from "@/components/mdx/CodeBlock";
import { Table } from "@/components/mdx/Table";
import { Term } from "@/components/mdx/Term";
import { ProseLink } from "@/components/mdx/ProseLink";
import { DefinitionBox } from "@/components/mdx/DefinitionBox";
import { TheoremBox } from "@/components/mdx/TheoremBox";
import { ExternalFigure } from "@/components/mdx/ExternalFigure";
import { InteractiveSection } from "@/components/mdx/InteractiveSection";
import { PredictBeforeReveal } from "@/components/mdx/PredictBeforeReveal";
import { LessonHook } from "@/components/narrative/LessonHook";
import { InsightBlock } from "@/components/narrative/InsightBlock";
import { DerivationSteps, DerivationStep } from "@/components/narrative/DerivationSteps";
import { EquationReveal } from "@/components/narrative/EquationReveal";
import { ResearchConnection } from "@/components/narrative/ResearchConnection";
import { HistoricalMoment } from "@/components/narrative/HistoricalMoment";
import { ChallengePrompt } from "@/components/narrative/ChallengePrompt";
import { BarChart, BarChartExplorer, EnergyLevelDiagram } from "@/components/visualizations/lazy";
import { ParametricCurve } from "@/components/visualizations/ParametricCurve";
import { StaticCircuitDiagram } from "@/components/visualizations/StaticCircuitDiagram";
import { PipelineDiagram } from "@/components/visualizations/PipelineDiagram";
import { MatrixGrid } from "@/components/visualizations/MatrixGrid";
import { MatrixGridExplorer } from "@/components/visualizations/MatrixGridExplorer";

// `th` was not mapped at all, so remark-gfm's bare `<th>` shipped on all 32
// lesson pages that contain a markdown table — 134 of the corpus's 139 header
// cells with no `scope`. Without it a screen reader moving cell to cell has
// nothing tying a cell to its column, so every data cell is announced as a
// bare value; the worst pages are `quantum-signal-processing` (14 headers),
// `surface-codes-in-depth` (11) and `state-vector-simulation` (7).
//
// `scope="col"` unconditionally, which is safe because of where these come
// from: GFM table syntax has exactly one header row and no row-header
// concept, so remark-gfm can only ever emit column headers. A lesson that
// hand-writes an HTML `<table>` in MDX bypasses this mapping entirely and is
// free to set its own scope.
//
// Props are spread *after* the default so an author-supplied `scope` wins
// rather than being silently overwritten.
//
// Costs nothing against the ≤30-component budget in
// src/lib/design/__tests__/mdxMapping.test.ts: that budget counts *imported*
// names, and this is defined in this file.
function TableHeaderCell(props: ComponentPropsWithoutRef<"th">) {
  return <th scope="col" {...props} />;
}

// A short piece of code such as `ctrl-C` must not break at its hyphen. A long
// identifier still wraps, and a fenced block ends in a newline, so it is left.
function Code({ children, className, ...props }: ComponentPropsWithoutRef<"code">) {
  const short = typeof children === "string" && children.length <= 24 && !children.includes("\n");
  return (
    <code className={short ? "whitespace-nowrap" : className} {...props}>
      {children}
    </code>
  );
}

const components: MDXComponents = {
  // POLICY: this mapping is reserved for components used broadly across the
  // lesson corpus (roughly ≥10 lessons, or universal like the table wrapper).
  // Every component mapped here is eagerly imported into EVERY one of the
  // ~219 compiled lesson MDX modules' graphs — for the many "use client"
  // components that means every lesson page's client bundle carries them,
  // and every static-generation worker pays their build-memory cost, whether
  // the lesson uses them or not. Narrowly-used components are instead
  // imported explicitly (`import { X } from "@/components/..."`) by the few
  // lessons that use them. This is safe to enforce strictly: a JSX tag that
  // is neither mapped here nor imported by its lesson file fails the build
  // loudly, because `loadLesson` (src/lib/content/lessonModules.ts) deliberately
  // does NOT catch import/evaluation errors for known slugs — an undefined
  // component throws at render instead of silently 404ing. The invariant is
  // guarded by src/lib/design/__tests__/mdxMapping.test.ts.
  a: ProseLink,
  table: Table,
  th: TableHeaderCell,
  pre: CodeBlock,
  code: Code,
  // Not used in any authored lesson — injected into every compiled lesson by
  // src/lib/mdx/rehypeMath.mjs (one per equation), so it MUST stay
  // mapped or every math-bearing lesson fails to render.
  MathHtml,
  Callout,
  Term,
  DefinitionBox,
  TheoremBox,
  ExternalFigure,
  InteractiveSection,
  PredictBeforeReveal,
  LessonHook,
  InsightBlock,
  DerivationSteps,
  DerivationStep,
  EquationReveal,
  ResearchConnection,
  HistoricalMoment,
  ChallengePrompt,
  BarChart,
  BarChartExplorer,
  EnergyLevelDiagram,
  ParametricCurve,
  StaticCircuitDiagram,
  PipelineDiagram,
  MatrixGrid,
  MatrixGridExplorer,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
