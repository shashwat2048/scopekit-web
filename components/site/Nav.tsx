"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, Container } from "@/components/ui";
import { NAV } from "@/content/home";
import { SmartLink } from "./SmartLink";
import kitten from "@/app/icon.png";

/** Menu links that point at a part of the home page, such as "/#bug-hunt". */
const SECTION_LINKS = NAV.map(({ href }) => href).filter((href) => href.startsWith("/#"));

/** The section link whose part of the home page is under the reader's eyes, or nothing in between. */
function useSectionInView(path: string) {
  const [inView, setInView] = useState<string>();

  useEffect(() => {
    if (path !== "/") return;
    // A line two fifths down the screen: a section counts from when it crosses that line.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const href = `/#${target.id}`;
          setInView((now) => (isIntersecting ? href : now === href ? undefined : now));
        }
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const href of SECTION_LINKS) {
      const section = document.getElementById(href.slice(2));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [path]);

  return path === "/" ? inView : undefined;
}

/** Whether the page has moved under the menu, so that the menu needs a band to sit on. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const read = () => setScrolled(scrollY > 16);
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  return scrolled;
}

export function Nav() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const inView = useSectionInView(path);
  const scrolled = useScrolled();
  // One link at a time: inside a marked section, that section wins over Home.
  const current = (href: string) => {
    if (inView) return href === inView ? "location" : undefined;
    return href === path ? "page" : undefined;
  };
  const close = () => menu.current?.close();
  // A link to the page you are on does nothing by itself, so Home and the logo scroll up instead.
  const toTop = (href: string) => {
    if (href !== "/" || path !== "/") return;
    // At once, and again shortly after: a scroll that is still gliding would carry the page off again.
    const jump = () => scrollY > 0 && window.scrollTo({ top: 0, behavior: "instant" });
    jump();
    for (const wait of [80, 200, 400]) setTimeout(jump, wait);
  };

  return (
    <header className="nav" data-scrolled={scrolled || undefined}>
      <Container stage className="nav-row">
        <Wordmark onClick={() => toTop("/")} />
        <nav aria-label="Main" className="nav-pill on-cream max-lg:hidden">
          <ul className="flex h-full">
            {/* The logo beside it is the home link here. The phone menu has room for both. */}
            {NAV.filter(({ href }) => href !== "/").map(({ label, href }) => (
              <li key={href} className="h-full">
                <SmartLink newTab href={href} className="nav-link" aria-current={current(href)} onClick={() => toTop(href)}>
                  <span>{label}</span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <Button href="/#setup" size="sm" className="nav-cta on-cream bg-transparent! max-lg:hidden">
            Get the prompt
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="needs-js on-cream bg-transparent! lg:hidden"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            Menu
          </Button>
        </div>
      </Container>

      <dialog ref={menu} className="menu on-lime pointer-events-auto" aria-label="Menu">
        <Container stage className="nav-row shrink-0">
          <Wordmark
            onClick={() => {
              close();
              toTop("/");
            }}
          />
          <Button size="sm" variant="outline" className="on-cream bg-transparent!" onClick={close}>
            Close
          </Button>
        </Container>
        <nav aria-label="Menu" className="container-page mt-auto pt-8 pb-8">
          <ul>
            {NAV.map(({ label, href }) => (
              <li key={href}>
                <SmartLink
                  newTab
                  href={href}
                  className="menu-link display text-title"
                  aria-current={current(href)}
                  onClick={() => {
                    close();
                    toTop(href);
                  }}
                >
                  {label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </header>
  );
}

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} aria-label="ScopeKit home" className="nav-home nav-pill on-cream wordmark gap-2 pl-1.5 pr-5 text-[1.5rem]">
      <Image src={kitten} alt="" width={36} height={36} priority className="nav-kitten" />
      ScopeKit
    </Link>
  );
}
