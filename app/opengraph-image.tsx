import { Art, Headline, OG, ogImage, ogSize } from "@/lib/og/image";

export const alt =
  "Your agent fixed the bug. Which one? A cartoon calico cat looks through a telescope at green bugs crawling on an orange wall.";
export const size = ogSize;
export const contentType = "image/png";

/** The logo's lettering without its cat, because the picture already has one. The outline is a thicker copy behind. */
function Wordmark() {
  return (
    <div style={{ display: "flex", position: "relative", marginLeft: 6, marginBottom: 10 }}>
      <div style={{ display: "flex", color: OG.ink, WebkitTextStroke: `18px ${OG.ink}` }}>
        <Headline size={94}>ScopeKit</Headline>
      </div>
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, color: OG.cream }}>
        <Headline size={94}>ScopeKit</Headline>
      </div>
    </div>
  );
}

// The first screen of the site as a picture. The middle carries the message, because some apps crop to a square.
export default function Image() {
  return ogImage(
    OG.lime,
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <div style={{ position: "absolute", left: 46, top: 30, display: "flex" }}>
        <Headline size={89}>Your agent fixed the bug.</Headline>
      </div>
      <div style={{ position: "absolute", right: 48, top: 122, display: "flex" }}>
        <Headline size={89}>Which one?</Headline>
      </div>
      <div style={{ position: "absolute", left: -4, bottom: -34, display: "flex" }}>
        <Art name="hero" width={715} />
      </div>
      <div style={{ position: "absolute", right: 48, bottom: 44, width: 410, display: "flex", flexDirection: "column", gap: 20 }}>
        <Wordmark />
        <div style={{ display: "flex", fontSize: 31, lineHeight: 1.25 }}>Find the five bugs your AI agent left behind.</div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "14px 30px 16px",
            background: OG.ink,
            color: OG.lime,
            borderRadius: 20,
            fontSize: 31,
          }}
        >
          Play the bug hunt
        </div>
      </div>
    </div>,
  );
}
