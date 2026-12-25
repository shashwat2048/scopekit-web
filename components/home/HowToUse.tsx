import type { CSSProperties } from "react";
import { Bubble, Container, CopyButton, Disclosure, PromptPanel, Section, Tabs } from "@/components/ui";
import { EXAMPLE_REQUESTS, HOW_TO_USE, SECTION_IDS } from "@/content/home";
import { COMPATIBILITY, MODES, REMOVE, REQUIREMENTS, UPGRADE } from "@/content/modes";

export function HowToUse() {
  const [, pasteStep] = HOW_TO_USE.steps;
  return (
    <Section id={SECTION_IDS.howToUse} ground="orange" edge="ears" edgeAt="14%">
      <Container>
        <h2 className="max-w-none">{HOW_TO_USE.title}</h2>
        <p className="mt-5 text-lead">{HOW_TO_USE.intro}</p>

        <div className="grid-page mt-(--space-head)">
          {/* First in the document so that a phone shows the steps before the prompt. */}
          <div className="grid content-start gap-8 lg:col-span-4 lg:col-start-9 lg:row-start-1">
            <ol className="grid gap-7">
              {HOW_TO_USE.steps.map((step, i) => (
                <li key={step.title} className="step">
                  <span className="display text-title" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-lead">{step.title}</h3>
                    <p className="mt-2">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div>
              <h3 className="text-lead">{REQUIREMENTS.title}</h3>
              <ul className="mt-2">
                {REQUIREMENTS.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-3 text-small">{REQUIREMENTS.note}</p>
              <a href={REQUIREMENTS.href} className="link mt-1 inline-block py-2 text-small">
                Verification report
              </a>
            </div>
          </div>

          <div id="setup" className="min-w-0 lg:col-span-8 lg:row-start-1 lg:pr-6">
          <Tabs
            label={HOW_TO_USE.title}
            items={MODES.map((mode) => ({
              id: mode.id,
              label: mode.recommended ? `${mode.name}, recommended` : mode.name,
              content: (
                <>
                  <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
                    <div>
                      <p className="text-lead font-bold">{mode.bestFor}</p>
                      <p className="mt-1">Adds: {mode.adds.charAt(0).toLowerCase() + mode.adds.slice(1)}</p>
                    </div>
                    <div>
                      <p>{mode.description}</p>
                    </div>
                  </div>
                  <p className="mode-note">{mode.note}</p>
                  <div className="mode-prompt">
                    <PromptPanel title={pasteStep.title} text={mode.prompt} copyLabel={HOW_TO_USE.copyLabel} />
                  </div>
                </>
              ),
            }))}
          />
          </div>
        </div>

        <h3 className="mt-(--space-section) text-title">{HOW_TO_USE.examplesTitle}</h3>
        {/* Scrolls sideways on phones. Browsers make such a list focusable themselves, and a tabIndex
            would add an empty stop on desktop, where it does not scroll. */}
        <ul className="requests max-md:bleed max-md:shelf">
          {EXAMPLE_REQUESTS.map(({ title, request }, i) => (
            <li key={title} style={{ "--n": i } as CSSProperties}>
              <Bubble tail={i % 2 ? "right" : "left"}>
                <span className="sr-only">{title}: </span>
                {request}
              </Bubble>
            </li>
          ))}
        </ul>

        <div className="mt-(--space-section) grid gap-x-10 lg:grid-cols-2">
          <div className="min-w-0">
            <Disclosure question={COMPATIBILITY.title}>
              <div className="overflow-x-auto">
                <table className="compat w-full text-left text-small">
                  <thead>
                    <tr>
                      <th scope="col">Client</th>
                      <th scope="col">Aware</th>
                      <th scope="col">Complete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPATIBILITY.rows.map((row) => (
                      <tr key={row.client}>
                        <th scope="row">{row.client}</th>
                        <td>{row.aware}</td>
                        <td>{row.complete}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4">{COMPATIBILITY.note}</p>
              <a href={COMPATIBILITY.href} className="link mt-2 inline-block py-2">
                Compatibility notes on GitHub
              </a>
            </Disclosure>
          </div>
          <div className="min-w-0">
            <Disclosure question={UPGRADE.title}>
              <p>{UPGRADE.body}</p>
              <div className="mt-4 [--prompt-h:18rem]">
                <PromptPanel title="The upgrade prompt" text={UPGRADE.prompt} copyLabel={HOW_TO_USE.copyLabel} />
              </div>
              <h4 className="mt-8 text-lead">{REMOVE.title}</h4>
              <p className="mt-2">{REMOVE.body}</p>
              <dl className="mt-4 grid gap-5">
                {REMOVE.commands.map(({ label, command }) => (
                  <div key={label} className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
                    <div className="min-w-0">
                      <dt>{label}</dt>
                      <dd>
                        <code className="wrap-anywhere">{command}</code>
                      </dd>
                    </div>
                    <CopyButton text={command} label="Copy" size="sm" variant="outline" />
                  </div>
                ))}
              </dl>
            </Disclosure>
          </div>
        </div>
      </Container>
    </Section>
  );
}
