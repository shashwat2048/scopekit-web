import { Art, Headline, OG, ogImage, ogSize } from "@/lib/og/image";

export const alt = "Shashwat Shinghal, creator of ScopeKit, with a black cat in an orange scarf flying a paper plane.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage(
    OG.lime,
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "0 44px 0 64px" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 600, gap: 30 }}>
        <Headline size={118}>Shashwat Shinghal</Headline>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex" }}>Creator of ScopeKit</div>
          <div style={{ display: "flex" }}>Shashwat Ships on YouTube</div>
        </div>
      </div>
      <Art name="plane" width={470} />
    </div>,
  );
}
