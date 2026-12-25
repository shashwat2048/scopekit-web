"use client";

import { useEffect } from "react";

/**
 * A link to a part of the page moves the view, but a client side router leaves the keyboard behind.
 * This takes the focus along, so the next Tab continues from the section and a screen reader follows.
 */
export function HashFocus() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!link || link.target === "_blank" || link.origin !== location.origin) return;
      const id = decodeURIComponent(link.hash.slice(1));
      const { pathname } = link;
      clearTimeout(timer);
      // The section may be on another page that is still on its way.
      const follow = (tries: number) => {
        const section = location.pathname === pathname ? document.getElementById(id) : null;
        if (!section) {
          if (tries > 0) timer = setTimeout(() => follow(tries - 1), 150);
          return;
        }
        if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
      };
      timer = setTimeout(() => follow(20), 60);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimeout(timer);
    };
  }, []);

  return null;
}
