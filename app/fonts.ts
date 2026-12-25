import { DM_Mono, Fraunces, Onest } from "next/font/google";

// The wordmark's own face. Only the italic is loaded: every heading is set whole in
// 900 italic with SOFT at 100. WONK stays off, because its b and h read as 6 and fi.
// The optical size is left out on purpose. It fixes the cut at 14, which is chunkier
// than the logo's 144 and halves the file (78 KB against 149 KB).
const display = Fraunces({
  subsets: ["latin"],
  style: "italic",
  axes: ["SOFT"],
  variable: "--font-display",
  fallback: ["Georgia", "serif"],
});

const body = Onest({
  subsets: ["latin"],
  variable: "--font-body",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

// Code, prompts and measured figures. Never labels.
const mono = DM_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});

export const fontVariables = `${display.variable} ${body.variable} ${mono.variable}`;
