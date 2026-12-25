import type { Metadata } from "next";
import Image from "next/image";
import { Button, Container, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found | ScopeKit" };

export default function NotFound() {
  return (
    <Section id="lost" ground="ink" className="grid min-h-[80svh] items-center border-t-0">
      <Container className="grid-page items-center">
        <div className="lg:col-span-6">
          <h1>Nothing here. Not even a bug.</h1>
          <p className="mt-6 text-lead">The cat checked twice. This page moved, or it never existed.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button href="/">Back to the start</Button>
            <Button href="/#bug-hunt" variant="outline">
              Play the bug hunt
            </Button>
          </div>
        </div>
        <Image
          src="/brand/scopekit-kitten.png"
          alt=""
          width={1280}
          height={640}
          sizes="(min-width: 64rem) 45vw, 90vw"
          className="mix-blend-lighten lg:col-span-6"
          preload
        />
      </Container>
    </Section>
  );
}
