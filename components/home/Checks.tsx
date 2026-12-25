import { Container, Section } from "@/components/ui";
import { CHECKS } from "@/content/home";
import { ChecksStage } from "./ChecksStage";
import { still } from "./still";

export function Checks() {
  return (
    <>
      <a href="#the-rule" className="skip-link checks-skip">
        Skip the animation
      </a>
      <ChecksStage stills={[0, 1, 2, 3, 4, 5].map((n) => still(`checks-${n}`))} />
      <Section id="the-rule" ground="ink" className="the-rule straddle">
        <Container className="grid-page">
          <div className="lg:col-span-5">
            <h3 className="text-title">{CHECKS.ruleLabel}</h3>
            <a href={CHECKS.source.href} className="link mt-5 inline-block py-1">
              {CHECKS.source.label}
            </a>
          </div>
          <ol className="rule-list slab on-lime straddle-object lg:col-span-7">
            {CHECKS.items.map((check) => (
              <li key={check.number}>{check.rule}</li>
            ))}
          </ol>
        </Container>
      </Section>
    </>
  );
}
