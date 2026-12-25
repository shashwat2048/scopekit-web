import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import ShortsShelf from "@/components/shorts/ShortsShelf";
import { SmartLink } from "@/components/site/SmartLink";
import { Container, cx, Section } from "@/components/ui";
import { MAKER } from "@/content/story";
import { pageMetadata } from "@/lib/seo";
import { SHORTS } from "@/lib/shorts";
import { SITE } from "@/lib/site";
import styles from "./creator.module.css";

export const metadata = pageMetadata("/shashwat-shinghal");

/** Profiles of the same person, for rel="me". */
const PROFILES: string[] = [SITE.githubProfile, SITE.youtube];

// Each block starts lower than the one before it.
const STEPS = ["", "lg:mt-24", "lg:mt-48"];

export default function CreatorPage() {
  return (
    <>
      <JsonLd page="/shashwat-shinghal" />

      <Section id="creator" ground="orange" className={cx("straddle", styles.header)}>
        <Container className={cx("relative", styles.layout)}>
          <h1 className="lg:max-w-[5em]">{MAKER.title}</h1>
          <p className="mt-6 text-lead lg:max-w-[24rem] xl:max-w-(--measure)">{MAKER.intro}</p>
          <div className={styles.portrait}>
            <div className={cx("lens", styles.lens)}>
              <Image
                src="/brand/shashwat-ships.png"
                alt="Shashwat Ships logo: a black cat in an orange scarf on a paper plane"
                width={1000}
                height={1000}
                sizes="(min-width: 64rem) min(44vw, 36rem), 80vw"
                preload
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section id="facts" ground="cream" className={styles.facts}>
        <Container>
          <div className="grid-page">
            {MAKER.sections.map(({ title, body }, index) => (
              <div key={title} className={cx("lg:col-span-4", STEPS[index])}>
                <h2 className="text-shout">{title}</h2>
                <p className="mt-4">{body}</p>
              </div>
            ))}
          </div>
          <blockquote className="my-(--space-section)">
            <p className="display max-w-none text-title text-balance">{MAKER.quote}</p>
          </blockquote>
          <ul className={styles.rows}>
            {MAKER.links.map(({ label, href }) => (
              <li key={href}>
                <SmartLink
                  href={href}
                  rel={PROFILES.includes(href) ? "me" : undefined}
                  className={cx("display text-shout", styles.row)}
                >
                  {label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id="shorts" ground="lime" edge="ears" edgeAt="30%" aria-labelledby="shorts-title">
        <ShortsShelf shorts={SHORTS} headingId="shorts-title" />
      </Section>
    </>
  );
}
