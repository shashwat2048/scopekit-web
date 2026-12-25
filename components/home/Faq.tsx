import { Container, Disclosure, Section } from "@/components/ui";
import { FAQ } from "@/content/faq";
import { FAQ_SECTION, SECTION_IDS } from "@/content/home";

export function Faq() {
  return (
    <Section id={SECTION_IDS.faq} ground="cream" edge="lens">
      <Container className="grid-page">
        <div className="lg:col-span-4">
          <h2 className="lg:sticky lg:top-28 lg:text-[clamp(3rem,5.1vw,4.2rem)]">{FAQ_SECTION.title}</h2>
        </div>
        <div className="lg:col-span-8">
          {FAQ.map(({ question, answer }, i) => (
            <Disclosure key={question} question={question} open={i === 0}>
              <p>{answer}</p>
            </Disclosure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
