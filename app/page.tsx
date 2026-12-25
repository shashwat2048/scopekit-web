import "@/components/home/home.css";
import { BugHunt } from "@/components/home/BugHunt";
import { Checks } from "@/components/home/Checks";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { HowToUse } from "@/components/home/HowToUse";
import { Proof } from "@/components/home/Proof";
import { still } from "@/components/home/still";
import { StoryTeaser } from "@/components/home/StoryTeaser";
import { Tools } from "@/components/home/Tools";
import { WhatItIs } from "@/components/home/WhatItIs";
import { JsonLd } from "@/components/JsonLd";
import ShortsShelf from "@/components/shorts/ShortsShelf";
import { Section } from "@/components/ui";
import { FAQ } from "@/content/faq";
import { SECTION_IDS } from "@/content/home";
import { pageMetadata } from "@/lib/seo";
import { SHORTS } from "@/lib/shorts";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <>
      <JsonLd page="/" faq={FAQ} />
      <Hero />
      <WhatItIs />
      <BugHunt still={still("hunt")} />
      <Checks />
      <Proof />
      <HowToUse />
      <Tools />
      <Section id={SECTION_IDS.shorts} ground="cream" className="before-teaser" aria-labelledby="shorts-title">
        <ShortsShelf shorts={SHORTS} headingId="shorts-title" />
      </Section>
      <StoryTeaser />
      <Faq />
    </>
  );
}
