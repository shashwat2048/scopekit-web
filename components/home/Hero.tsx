import Link from "next/link";
import { Button, Container, Section } from "@/components/ui";
import { HERO } from "@/content/home";
import { HeroStage } from "./HeroStage";
import { still } from "./still";

export function Hero() {
  const [first, second] = HERO.headline.split(/(?<=\.) /);
  return (
    <Section id="hero" ground="lime" className="hero straddle">
      <Container stage className="hero-stage">
        <h1>
          <span className="block">{first} </span>
          <span className="block lg:text-right">{second}</span>
        </h1>
        <div className="hero-copy">
          <p className="text-lead">{HERO.sentence}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3">
            <Button href={HERO.primary.href}>{HERO.primary.label}</Button>
            <Button href={HERO.secondary.href} variant="outline" className="max-lg:hidden">
              {HERO.secondary.label}
            </Button>
            <Link href={HERO.secondary.href} className="link py-2 lg:hidden">
              {HERO.secondary.label}
            </Link>
          </div>
          <Link href={HERO.proof.href} className="link mt-4 inline-block py-1 font-bold whitespace-nowrap max-sm:text-small">
            {HERO.proof.label}
          </Link>
          <p className="hero-works mt-1 text-small">{HERO.worksWith}</p>
        </div>
        <HeroStage still={still("hero")} />
      </Container>
    </Section>
  );
}
