import { Color } from "three";

const FALLBACK = {
  lime: "#b9ff45",
  limeDeep: "#93db1f",
  ink: "#101116",
  inkSoft: "#24252f",
  cream: "#fff1d9",
  creamDeep: "#f3dfbe",
  orange: "#ff4a00",
  orangeDeep: "#e84300",
  gold: "#ffc44d",
  peach: "#f9a98b",
  violet: "#9b8cff",
} as const;

const TOKEN: Record<keyof typeof FALLBACK, string> = {
  lime: "--lime",
  limeDeep: "--lime-deep",
  ink: "--ink",
  inkSoft: "--ink-soft",
  cream: "--cream",
  creamDeep: "--cream-deep",
  orange: "--orange",
  orangeDeep: "--orange-deep",
  gold: "--gold",
  peach: "--peach",
  violet: "--violet",
};

export type PaletteName = keyof typeof FALLBACK;
export type Palette = Record<PaletteName, Color> & { css: Record<PaletteName, string>; patch: Color; patchCss: string };

/** Reads the site's colour tokens. Any CSS colour syntax works, because a canvas does the parsing. */
export function readPalette(element: Element): Palette {
  const style = getComputedStyle(element);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const css = {} as Record<PaletteName, string>;
  const out = {} as Record<PaletteName, Color>;
  for (const name of Object.keys(FALLBACK) as PaletteName[]) {
    const raw = style.getPropertyValue(TOKEN[name]).trim();
    let value: string = FALLBACK[name];
    if (raw && ctx && CSS.supports("color", raw)) {
      ctx.fillStyle = raw;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      value = `rgb(${r}, ${g}, ${b})`;
    }
    css[name] = value;
    out[name] = new Color(value);
  }
  // The calico's dark fur in the logo is ink with a little warmth of its own.
  const patchCss = "#2b2941";
  return Object.assign(out, { css, patch: new Color(patchCss), patchCss });
}
