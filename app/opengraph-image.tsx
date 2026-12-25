import { Art, Headline, OG, ogImage, ogSize } from "@/lib/og/image";

export const alt =
  "ScopeKit wordmark with a cartoon calico cat looking through a telescope. Catch the bugs you didn't know to ask about.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage(
    OG.lime,
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", gap: 26 }}>
      <Art name="lockup" width={860} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Headline size={56}>Catch the bugs you didn’t ask about.</Headline>
        <div style={{ display: "flex" }}>Free and open source, by Shashwat Shinghal</div>
      </div>
    </div>,
  );
}
