import { Headline, OG, ogImage, ogSize } from "@/lib/og/image";

export const alt = "ScopeKit benchmark: 34 of 35 related bugs caught, against 0 of 35 without it.";
export const size = ogSize;
export const contentType = "image/png";

function Score({ value, label, ground, figure, grow }: { value: string; label: string; ground: string; figure: number; grow: number }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        flexGrow: grow,
        flexBasis: 0,
        padding: "22px 36px 28px",
        background: ground,
        color: OG.ink,
        border: `8px solid ${OG.ink}`,
        borderRadius: 32,
      }}
    >
      <Headline size={figure}>{value}</Headline>
      <div style={{ display: "flex", fontSize: 38 }}>{label}</div>
    </div>
  );
}

export default function Image() {
  return ogImage(
    OG.gold,
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "48px 60px" }}>
      <Headline size={62}>ScopeKit, with the receipts</Headline>
      <div style={{ display: "flex", gap: 28, height: 310 }}>
        <Score value="34 of 35" label="related bugs caught" ground={OG.lime} figure={140} grow={2} />
        <Score value="0 of 35" label="without it" ground={OG.cream} figure={80} grow={1} />
      </div>
      <div style={{ display: "flex", fontSize: 31 }}>One small test app, 7 runs each, Claude Code with Haiku 5.5.</div>
    </div>,
  );
}
