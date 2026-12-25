import { Container, Disclosure, Section } from "@/components/ui";
import { SECTION_IDS, TOOLS } from "@/content/home";
import { WORKFLOW_GROUPS } from "@/content/workflows";
import { ToolTabs } from "./ToolTabs";

export function Tools() {
  return (
    <Section id={SECTION_IDS.tools} ground="ink" edge="fold">
      <Container>
        <div className="grid-page">
          <div className="lg:col-span-8">
            <h2>{TOOLS.title}</h2>
            <p className="mt-5 text-lead">{TOOLS.intro}</p>
          </div>
          <p className="self-end lg:col-span-4">{TOOLS.honesty}</p>
        </div>
        <div className="mt-(--space-head)">
          <ToolTabs />
        </div>

        <div className="grid-page mt-(--space-section) items-end">
          <h2 className="max-w-none lg:col-span-7">{TOOLS.workflowsTitle}</h2>
          <p className="text-lead lg:col-span-5">{TOOLS.workflowsIntro}</p>
        </div>

        {/* Six closed topics, so nobody meets 27 names at once. */}
        <div className="topics">
          {WORKFLOW_GROUPS.map((group) => (
            <Disclosure key={group.title} question={group.title} note={`${group.workflows.length} guides`}>
              <ul className="grid gap-4">
                {group.workflows.map((flow) => (
                  <li key={flow.name}>
                    <a href={flow.href} className="link font-bold">
                      {flow.name}
                    </a>
                    <p>{flow.description}</p>
                  </li>
                ))}
              </ul>
            </Disclosure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
