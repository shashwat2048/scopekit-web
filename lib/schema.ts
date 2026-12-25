import { absoluteUrl, PAGES, type PagePath } from "./seo";
import { shortEmbed, shortPage, shortPoster, SHORTS, type Short } from "./shorts";
import { SITE } from "./site";

export type JsonLdNode = { "@type": string; [key: string]: unknown };
export type Faq = { question: string; answer: string };

/** Stable ids. Every page points at the same person and the same software. */
const ID = {
  website: `${SITE.url}/#website`,
  software: `${SITE.url}/#software`,
  person: `${absoluteUrl("/shashwat-shinghal")}#person`,
};
const ref = (id: string) => ({ "@id": id });
/** Google rejects a date without a time and timezone here. A plain date becomes midnight in India. */
const dateTime = (date: string) => (date.includes("T") ? date : `${date}T00:00:00+05:30`);

const person: JsonLdNode = {
  "@type": "Person",
  "@id": ID.person,
  name: SITE.author,
  givenName: "Shashwat",
  familyName: "Shinghal",
  alternateName: "Shashwat Ships",
  url: absoluteUrl("/shashwat-shinghal"),
  jobTitle: "Software engineer",
  description: "Software engineer and creator of ScopeKit.",
  knowsAbout: ["Backend engineering", "Django", "PostgreSQL", "Redis", "Celery", "AI coding agents"],
  sameAs: [SITE.githubProfile, SITE.youtube],
};

const website: JsonLdNode = {
  "@type": "WebSite",
  "@id": ID.website,
  name: SITE.name,
  alternateName: "ScopeKit by Shashwat Shinghal",
  url: SITE.url,
  inLanguage: "en",
  description: PAGES["/"].description,
  publisher: ref(ID.person),
  about: ref(ID.software),
};

const software: JsonLdNode = {
  "@type": "SoftwareApplication",
  "@id": ID.software,
  name: SITE.name,
  alternateName: "ScopeKit by Shashwat Shinghal",
  description:
    "A local command-line tool for AI coding agents, with 27 optional workflows and a short rule of four checks for changes to money, stock, balances and bookings.",
  // Other tools use this name on npm and PyPI.
  disambiguatingDescription:
    "The Python toolkit at github.com/shashwat2048/scopekit. It is not the scopekit package on npm or PyPI.",
  url: SITE.url,
  image: `${SITE.url}/brand/scopekit-kitten.png`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS, Linux, Windows",
  softwareRequirements: "Git, Python 3.10 or later, and a coding agent that can run terminal commands",
  softwareVersion: SITE.version,
  downloadUrl: SITE.release,
  license: `${SITE.github}/blob/main/LICENSE`,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: ref(ID.person),
  sameAs: [SITE.github, SITE.agensi],
};

function webPage(path: PagePath, extra: Record<string, unknown> = {}): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: PAGES[path].title,
    description: PAGES[path].description,
    inLanguage: "en",
    dateModified: dateTime(PAGES[path].updated),
    isPartOf: ref(ID.website),
    ...(path !== "/" && { breadcrumb: ref(`${url}#breadcrumb`) }),
    ...extra,
  };
}

function breadcrumb(path: Exclude<PagePath, "/">): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url },
      { "@type": "ListItem", position: 2, name: PAGES[path].name, item: url },
    ],
  };
}

function faqPage(faq: readonly Faq[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    "@id": `${SITE.url}/#faq`,
    isPartOf: ref(ID.website),
    mainEntity: faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

function article(): JsonLdNode {
  const url = absoluteUrl("/story");
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: PAGES["/story"].title,
    description: PAGES["/story"].description,
    image: `${url}/opengraph-image`,
    // No datePublished until the site has a real launch date.
    dateModified: dateTime(PAGES["/story"].updated),
    inLanguage: "en",
    author: ref(ID.person),
    publisher: ref(ID.person),
    about: ref(ID.software),
    mainEntityOfPage: ref(`${url}#webpage`),
  };
}

/** Google needs an upload date, so a Short without one is left out. */
function videos(shorts: readonly Short[]): JsonLdNode[] {
  return shorts.flatMap(({ id, title, hook, date }) =>
    date
      ? [
          {
            "@type": "VideoObject",
            "@id": `${shortPage(id)}#video`,
            name: title,
            description: hook,
            thumbnailUrl: [shortPoster(id), shortPoster(id, "hqdefault")],
            uploadDate: dateTime(date),
            embedUrl: shortEmbed(id),
            url: shortPage(id),
            inLanguage: "en",
            author: ref(ID.person),
          },
        ]
      : [],
  );
}

/** `faq` must be exactly the questions shown on the page. */
export function pageGraph(path: PagePath, faq: readonly Faq[] = []): JsonLdNode[] {
  const shared = [website, person, software];
  switch (path) {
    case "/":
      return [
        ...shared,
        webPage("/", { mainEntity: ref(ID.software) }),
        ...(faq.length ? [faqPage(faq)] : []),
        ...videos(SHORTS),
      ];
    case "/benchmarks":
      return [...shared, webPage(path, { about: ref(ID.software) }), breadcrumb(path)];
    case "/story":
      return [...shared, webPage(path), article(), breadcrumb(path)];
    case "/shashwat-shinghal":
      return [
        ...shared,
        webPage(path, { "@type": "ProfilePage", mainEntity: ref(ID.person) }),
        breadcrumb(path),
        ...videos(SHORTS),
      ];
  }
}
