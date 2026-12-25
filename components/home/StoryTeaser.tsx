import Link from "next/link";
import { Button, Container, Section } from "@/components/ui";
import { SECTION_IDS, STORY_TEASER } from "@/content/home";
import { PlaneStage } from "./PlaneStage";
import { still } from "./still";

export function StoryTeaser() {
  return (
    <Section id={SECTION_IDS.story} ground="lime" edge="fold" className="teaser">
      <svg className="teaser-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M22 0C-4 34 14 78 38 70 60 62 50 40 66 36" />
      </svg>
      <PlaneStage still={still("plane")} />
      <Container className="teaser-copy relative z-4">
        <h2 className="text-hero lg:w-7/12">{STORY_TEASER.title}</h2>
        <blockquote className="mt-6 grid gap-4 lg:w-1/2">
          {STORY_TEASER.quote.map((text) => (
            <p key={text} className="text-lead">
              {text}
            </p>
          ))}
        </blockquote>
        <p className="mt-4 font-bold">
          <Link href={STORY_TEASER.author.href} className="link py-1">
            {STORY_TEASER.author.label}
          </Link>
        </p>
        <Button href={STORY_TEASER.action.href} variant="outline" className="mt-6">
          {STORY_TEASER.action.label}
        </Button>
      </Container>
    </Section>
  );
}
