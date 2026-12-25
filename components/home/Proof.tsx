import { Button, Container, Section, Star } from "@/components/ui";
import { PROOF, SECTION_IDS } from "@/content/home";
import { Grow } from "./Grow";

const [fixed, caught] = PROOF.stats;

/** "34 of 35" as a fraction. */
const share = (figure: string) => {
  const [part, whole] = figure.split(" of ").map(Number);
  return part / whole;
};

export function Proof() {
  return (
    <Section id={SECTION_IDS.proof} ground="cream" className="straddled">
      <Container>
        <div className="grid-page items-end">
          <h2 className="max-w-none lg:col-span-9">{PROOF.title}</h2>
          <p className="lg:col-span-3">{PROOF.intro}</p>
        </div>

        <figure className="mt-(--space-head)">
          <figcaption>
            <h3>{caught.label}</h3>
          </figcaption>
          <p className="mt-6 font-bold">{PROOF.withoutLabel}</p>
          <div className="proof-bar">
            <p className="display pl-[0.4em] text-title">{caught.without}</p>
          </div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6">
            <p className="pb-2 font-bold">{PROOF.withLabel}</p>
            <p className="proof-star display flex items-center gap-[0.15em]">
              <Star className="w-[0.8em]" />
              {caught.with}
            </p>
          </div>
          <div className="proof-bar">
            <Grow share={share(caught.with)} className="bg-chart-with" />
          </div>
        </figure>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
          <p className="max-w-none text-small text-fg-muted">{PROOF.scope}</p>
          <p className="max-w-none">
            <strong>{fixed.label}:</strong> {fixed.without} without the rule, {fixed.with} with it.
          </p>
        </div>

        <h3 className="mt-(--space-section) text-title">{PROOF.winsTitle}</h3>
        <div className="mt-(--space-block) grid gap-x-10 gap-y-14 md:grid-cols-2 lg:gap-x-16">
          {PROOF.wins.map((win) => (
            <figure key={win.title}>
              <figcaption>
                <h4>{win.title}</h4>
              </figcaption>
              <Win label={PROOF.withoutLabel} percent={win.without} fill="bg-chart-without" />
              <Win label="With the checklist" percent={win.with} fill="bg-chart-with" big />
              <p className="mt-3 text-small text-fg-muted">Related bugs caught. {win.note}</p>
            </figure>
          ))}
        </div>

        <ul className="benefits slab on-gold">
          {PROOF.benefits.map(({ title, body }) => (
            <li key={title}>
              <h3 className="text-title">{title}</h3>
              <p className="text-lead">{body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-(--space-head) flex justify-end">
          <Button href={PROOF.action.href} variant="outline">
            {PROOF.action.label}
          </Button>
        </div>
      </Container>
    </Section>
  );
}

type WinProps = { label: string; percent: number; fill: string; big?: boolean };

function Win({ label, percent, fill, big }: WinProps) {
  return (
    <div className="mt-5">
      <div className="flex items-end justify-between gap-4">
        <p className="pb-1 font-bold">{label}</p>
        <p className={big ? "proof-star display" : "display text-shout"}>{percent}%</p>
      </div>
      <div className="proof-bar proof-bar-small">
        <Grow share={percent / 100} className={fill} />
      </div>
    </div>
  );
}
