import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";

/** Shared parts of the opengraph-image files. next/og cannot read CSS variables, so these copy app/tokens.css. */
export const OG = { lime: "#bcfc48", ink: "#101116", cream: "#fff1d9", orange: "#ff5414", gold: "#ffca57" };
export const ogSize = { width: 1200, height: 630 };

const file = (name: string) => readFile(join(process.cwd(), "lib/og", name));
// Fraunces is mapped to its plain b, d, h, k, l, v and w here, because next/og skips the feature browsers use for that.
const [display, body, lockup, plane, hero] = await Promise.all([
  file("Fraunces-BlackItalic.ttf"),
  file("Onest-SemiBold.ttf"),
  file("lockup.png"),
  file("plane.png"),
  file("hero.png"),
]);
const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/** Natural sizes: lockup 1200x504, plane 700x663, hero 1000x667 (the still in public/three, as a PNG). */
export const ART = {
  lockup: { src: dataUrl(lockup), ratio: 1200 / 504 },
  plane: { src: dataUrl(plane), ratio: 700 / 663 },
  hero: { src: dataUrl(hero), ratio: 1000 / 667 },
};

export function Art({ name, width, style }: { name: keyof typeof ART; width: number; style?: CSSProperties }) {
  const { src, ratio } = ART[name];
  // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img only
  return <img src={src} alt="" width={width} height={Math.round(width / ratio)} style={style} />;
}

export function Headline({ size, children }: { size: number; children: ReactNode }) {
  return (
    <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: size, lineHeight: 1.02, letterSpacing: "-0.02em" }}>
      {children}
    </div>
  );
}

export function ogImage(ground: string, children: ReactNode) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: ground,
          color: ground === OG.ink ? OG.cream : OG.ink,
          fontFamily: "Onest",
          fontSize: 34,
          lineHeight: 1.3,
        }}
      >
        {children}
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Fraunces", data: display, weight: 900, style: "normal" },
        { name: "Onest", data: body, weight: 600, style: "normal" },
      ],
    },
  );
}
