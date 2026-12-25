import { Container, CopyButton, Section } from "@/components/ui";
import { CHECKLIST, CHECKS } from "@/content/home";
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
            <p className="mt-5 text-lead">{CHECKS.ruleIntro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CopyButton text={CHECKLIST} label={CHECKS.copyLabel} />
              <a href={CHECKS.source.href} className="link py-1">
                {CHECKS.source.label}
              </a>
            </div>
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
