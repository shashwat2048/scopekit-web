import { Art, Headline, OG, ogImage, ogSize } from "@/lib/og/image";

export const alt = "The story behind ScopeKit, by Shashwat Shinghal, with a black cat flying a paper plane.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage(
    OG.gold,
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "0 44px 0 64px" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 590, gap: 32 }}>
        <Headline size={104}>The story behind ScopeKit</Headline>
        <div style={{ display: "flex" }}>by Shashwat Shinghal</div>
      </div>
      <Art name="plane" width={470} />
    </div>,
  );
}
