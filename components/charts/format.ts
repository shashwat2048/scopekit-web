import type { PassCount, Verdict } from "@/content/benchmarks";

const MODELS: Record<string, string> = {
  haiku: "Haiku 5.5",
  opus: "Opus 5.6",
  sonnet: "Sonnet 5.6",
};

/** Keeps a name and its version on one line. */
export const unbroken = (text: string) => text.replace(/ (?=\d)/g, "\u00a0");
export const modelName = (id: string) => unbroken(MODELS[id] ?? id);
export const of = ({ passed, total }: PassCount) => `${passed} of ${total}`;
export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
export const verdictName: Record<Verdict, string> = { helped: "Helped", unclear: "Unclear", none: "No benefit" };
