import {
  DESIGN_SYSTEM_GROUPS,
  DESIGN_SYSTEM_IMPORT_SAMPLE,
  DESIGN_SYSTEM_LEDE,
  DESIGN_SYSTEM_TITLE,
  DESIGN_SYSTEM_VERSION,
} from '@/constants/design-system'
import { DESIGN_SYSTEM_PAGES, designSystemPagePath } from '@/constants/design-system-pages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { IconTile } from '@repo/ui/components/icon-tile'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { Link } from 'react-router'

export function DesignSystemHome() {
  return (
    <div className="relative">
      <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-24 pt-14 md:px-8">
        
        <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
          Foundations, components and screens
          <span className="rounded-md border px-1.5 py-0.5 font-mono text-[11px] leading-none">
            {DESIGN_SYSTEM_VERSION}
          </span>
        </p>
        <h1 className="text-foreground mt-4 text-[52px] font-medium leading-[56px] tracking-[-0.045em]">
          {DESIGN_SYSTEM_TITLE}
        </h1>
        <p className="text-muted-foreground mt-5 max-w-xl text-base leading-7">
          {DESIGN_SYSTEM_LEDE}
        </p>

        <div className="mt-10 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="bg-card rounded-surface border p-5">
            <p className="text-sm font-medium">How a screen uses it</p>
            <p className="text-muted-foreground mt-1.5 text-sm leading-5">
              Every component on these pages is the real one, imported from the shared package. A
              screen imports the same file, so what is drawn here is what ships. Each example
              names its file, and the button beside the name copies the import path.
            </p>
          </div>
          <CodeFigure
            code={DESIGN_SYSTEM_IMPORT_SAMPLE}
            language={CODE_LANGUAGES.TS}
            caption="Any screen"
            actions={<CopyButton value={DESIGN_SYSTEM_IMPORT_SAMPLE} reveal={false} />}
          />
        </div>

        {DESIGN_SYSTEM_GROUPS.map((group) => (
          <section key={group.id} className="mt-12">
            <h2 className="text-muted-foreground text-xs font-medium">
              {group.title}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {DESIGN_SYSTEM_PAGES.filter((page) => page.group === group.id).map((page) => (
                <li key={page.id}>
                  <Link
                    to={designSystemPagePath(page.id)}
                    className="bg-card rounded-surface hover:border-gray-a7 group flex h-full items-start gap-3.5 border p-4 no-underline transition-hover"
                  >
                    <IconTile icon={page.icon} />
                    <span className="min-w-0">
                      <span className="text-foreground block text-sm font-medium">
                        {page.title}
                      </span>
                      <span className="text-muted-foreground mt-1 line-clamp-2 block text-support leading-5">
                        {page.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
