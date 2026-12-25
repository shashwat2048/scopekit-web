import { Button, Container, Section } from "@/components/ui";
import { FINAL_CTA, FOOTER } from "@/content/home";
import { SmartLink } from "./SmartLink";

export function Footer() {
  return (
    <footer>
      <Section id="footer" ground="ink" edge="ears" edgeAt="50%" className="pb-8">
        <Container>
            <div className="grid-page mb-(--space-section) items-end">
              <h2 className="max-w-none text-hero lg:col-span-8">{FINAL_CTA.title}</h2>
              <div className="lg:col-span-4 lg:pb-2">
                <p className="text-lead">{FINAL_CTA.body}</p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <Button size="lg" href={FINAL_CTA.primary.href}>
                    {FINAL_CTA.primary.label}
                  </Button>
                  <Button size="lg" variant="outline" href={FINAL_CTA.secondary.href}>
                    {FINAL_CTA.secondary.label}
                  </Button>
                </div>
              </div>
            </div>

          <div className="grid-page">
            <div className="lg:col-span-4">
              <p className="wordmark text-shout">ScopeKit</p>
              <p className="mt-4 max-w-80">{FOOTER.tagline}</p>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[auto_auto_auto] md:justify-between lg:col-span-7 lg:col-start-6">
              {FOOTER.groups.map((group) => (
                <div key={group.title}>
                  <h2 className="text-lead">{group.title}</h2>
                  <ul className="mt-2">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <SmartLink href={link.href} className="footer-link">
                          {link.label}
                        </SmartLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-12 flex flex-wrap justify-between gap-x-8 gap-y-2 text-small text-fg-muted">
            <p>{FOOTER.license}</p>
            <p className="max-w-none">{FOOTER.numbers}</p>
          </div>
        </Container>
      </Section>
    </footer>
  );
}
