import { Footer } from "@/components/site/Footer";
import { HashFocus } from "@/components/site/HashFocus";
import { Nav } from "@/components/site/Nav";
import { rootMetadata } from "@/lib/seo";
import { fontVariables } from "./fonts";
import "./globals.css";
import "@/components/site/site.css";

export const metadata = rootMetadata;

/** The shell of every page. It owns <main>, so a page returns its JsonLd and sections in a fragment. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to the content
        </a>
        <Nav />
        <HashFocus />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
