import { SHORTS_SECTION } from "@/content/home";
import type { Short } from "@/lib/shorts";
import { Shelf } from "./Shelf";

type ShortsShelfProps = { shorts: Short[]; headingId?: string };

/**
 * Heading, controls and posters. The page supplies the ground:
 * <Section id="shorts" ground="cream" aria-labelledby="shorts-title">
 *   <ShortsShelf shorts={SHORTS} headingId="shorts-title" />    SHORTS is in lib/shorts.ts
 * </Section>
 */
export default function ShortsShelf({ shorts, headingId = "shorts-title" }: ShortsShelfProps) {
  const { title, intro, action } = SHORTS_SECTION;
  return <Shelf shorts={shorts} headingId={headingId} title={title} intro={intro} channel={action} />;
}
