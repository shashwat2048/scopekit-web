import { pageGraph, type Faq } from "@/lib/schema";
import type { PagePath } from "@/lib/seo";

/** Mount once per page, first inside the page component. Pass `faq` only where those questions are visible. */
export function JsonLd({ page, faq }: { page: PagePath; faq?: readonly Faq[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": pageGraph(page, faq) });
  return (
    <script
      type="application/ld+json"
      // Escaped so that no string can close the script element.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
