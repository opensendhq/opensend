import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemTextHighlight } from '@/components/design-system/pages/text/design-system-text-highlight'
import { DesignSystemTextMotion } from '@/components/design-system/pages/text/design-system-text-motion'
import { DesignSystemTextSpacing } from '@/components/design-system/pages/text/design-system-text-spacing'
import { DesignSystemTextSteady } from '@/components/design-system/pages/text/design-system-text-steady'
import {
  DESIGN_SYSTEM_TEXT_LOG_LINES,
  DESIGN_SYSTEM_TEXT_RICH,
  DESIGN_SYSTEM_TEXT_RICH_LINKS,
  DESIGN_SYSTEM_TEXT_SHORT_LINES,
} from '@/constants/design-system-text'
import { RichText } from '@repo/ui/components/rich-text'
import { ScrollFade } from '@repo/ui/components/scroll-fade'

export function DesignSystemText() {
  return (
    <>
      <DesignSystemTextHighlight />
      <DesignSystemTextMotion />
      <DesignSystemTextSteady />
      <DesignSystemExample
        title="Rich text"
        uses={['rich-text']}
        note="<RichText text links renderers> tags in a string become nodes"
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">The string</p>
          <p className="bg-background rounded-lg border p-3 font-mono text-xs leading-5 [overflow-wrap:anywhere]">
            {DESIGN_SYSTEM_TEXT_RICH}
          </p>
        </div>
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">What it draws</p>
          <p className="text-sm leading-6 [&_a]:underline [&_a]:underline-offset-2">
            <RichText
              text={DESIGN_SYSTEM_TEXT_RICH}
              links={DESIGN_SYSTEM_TEXT_RICH_LINKS}
              renderers={{
                code: (inner) => (
                  <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">{inner}</code>
                ),
              }}
            />
          </p>
          <p className="text-muted-foreground text-support leading-5">
            A link inside the app routes in place, an outside one opens a new tab, and a tag with
            no link and no renderer is left as plain text.
          </p>
        </div>
      </DesignSystemExample>
      
      <DesignSystemTextSpacing />
      <DesignSystemExample
        title="Scroll fade"
        uses={['scroll-fade']}
        note="<ScrollFade> is every area that scrolls: it fades at an edge while more waits past it"
        bodyClassName="grid items-start gap-4 p-4 md:grid-cols-2"
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-muted-foreground text-support leading-5">
            A long list. The foot fades while more is below, and the top once something is above.
          </p>
          <ScrollFade className="bg-background h-44 rounded-lg border">
            <ul className="divide-y">
              {DESIGN_SYSTEM_TEXT_LOG_LINES.map((line) => (
                <li
                  key={line}
                  className="text-muted-foreground truncate whitespace-pre px-4 py-2 font-mono text-xs"
                >
                  {line}
                </li>
              ))}
            </ul>
          </ScrollFade>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-muted-foreground text-support leading-5">
            A list that fits. Nothing is hidden, so neither edge fades.
          </p>
          <ScrollFade className="bg-background h-44 rounded-lg border">
            <ul className="divide-y">
              {DESIGN_SYSTEM_TEXT_LOG_LINES.slice(0, DESIGN_SYSTEM_TEXT_SHORT_LINES).map((line) => (
                <li
                  key={line}
                  className="text-muted-foreground truncate whitespace-pre px-4 py-2 font-mono text-xs"
                >
                  {line}
                </li>
              ))}
            </ul>
          </ScrollFade>
        </div>
      </DesignSystemExample>
    </>
  )
}
