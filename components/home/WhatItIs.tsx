import type { CSSProperties } from "react";
import { Container, FocusHeading, Section } from "@/components/ui";
import { HERO, SECTION_IDS, WHAT_IT_IS, WHO_ITS_FOR, WHY } from "@/content/home";

const INDENTS = [0, 2, 1, 3];

export function WhatItIs() {
  const [first, ...rest] = WHAT_IT_IS.paragraphs;
  return (
    <Section id={SECTION_IDS.what} ground="cream" className="what straddled straddle">
      <Container>
        <div className="grid-page">
          <div className="lg:col-span-9">
            <FocusHeading>{WHAT_IT_IS.title}</FocusHeading>
          </div>
          <p className="self-end text-small lg:col-span-3 lg:col-start-10">{HERO.note}</p>
          <p className="max-w-none text-shout font-bold lg:col-span-6 lg:mt-8">{first}</p>
          <div className="grid gap-6 md:max-lg:grid-cols-2 lg:col-span-5 lg:col-start-8 lg:mt-10 lg:content-start">
            {rest.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        <div className="grid-page mt-(--space-section)">
          <div className="lg:col-span-4">
            <h2 className="lg:sticky lg:top-28">{WHO_ITS_FOR.title}</h2>
          </div>
          <ul className="grid gap-10 lg:col-span-8 lg:gap-16">
            {WHO_ITS_FOR.situations.map(({ title, body }, i) => (
              <li key={title} className="ladder-step" style={{ "--n": INDENTS[i] } as CSSProperties}>
                <h3 className="text-shout">{title}</h3>
                <p className="mt-3 max-w-[26rem]">{body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid-page mt-(--space-section) items-end">
          <div className="lg:col-span-6">
            <h2 className="text-heading">{WHY.title}</h2>
            <p className="mt-4 text-lead">{WHY.paragraphs[0]}</p>
            <p className="mt-4">{WHY.paragraphs[1]}</p>
          </div>
          <div className="skip-if slab on-ink straddle-object lg:col-span-5 lg:col-start-8">
            <h3 className="text-shout">{WHO_ITS_FOR.notFor.title}</h3>
            <p className="mt-3 text-lead">{WHO_ITS_FOR.notFor.body}</p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
