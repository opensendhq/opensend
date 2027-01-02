import { DocsLoading } from '@/components/docs/docs-loading'
import { DocsSearch } from '@/components/docs/docs-search'
import { DocsSidebar } from '@/components/docs/docs-sidebar'
import { DocsTabs } from '@/components/docs/docs-tabs'
import { DocsTesterProvider } from '@/components/docs/docs-tester-provider'
import { DocsTopBar } from '@/components/docs/docs-top-bar'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system-context'
import {
  DOCS_MAIN_ID,
  DOCS_RAILS_CLASS,
  DOCS_SEARCH_HOTKEY,
  DOCS_SIDEBAR_CLASS,
  DOCS_SLASH_HOTKEY,
} from '@/constants/docs'
import { docsPlaceOf } from '@/lib/docs'
import { docsHashOf } from '@/lib/docs-blocks'
import type { DocsFrameProps } from '@/types/interfaces/docs'
import { IconContext } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@repo/ui/components/sheet'
import { SHELL_SKIP_CLASS } from '@repo/ui/constants/shell'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { useScrollTrap } from '@repo/ui/hooks/use-scroll-trap'
import { cn } from '@repo/ui/lib/utils'
import { Suspense, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { useLocation } from 'react-router'

export function DocsFrame({ children }: DocsFrameProps) {
  useDesignSystemScope()
  const { pathname } = useLocation()
  const [searching, setSearching] = useState(false)
  const [browsing, setBrowsing] = useState(false)
  const sidebar = useScrollTrap<HTMLElement>()
  const { tab } = docsPlaceOf(pathname)
  const search = () => {
    setBrowsing(false)
    setSearching(true)
  }

  useHotkeys(DOCS_SEARCH_HOTKEY, search, { preventDefault: true, enableOnFormTags: true })
  useHotkeys(DOCS_SLASH_HOTKEY, search, { preventDefault: true, useKey: true })

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <DocsTesterProvider>
        <div className="bg-background text-foreground flex min-h-dvh w-full min-w-0 flex-col text-sm">
          <a href={docsHashOf(DOCS_MAIN_ID)} className={SHELL_SKIP_CLASS}>
            {m['docs.nav.skip']()}
          </a>
          <DocsTopBar active={tab.id} onSearch={search} onMenu={() => setBrowsing(true)} />
          <div className={cn(DOCS_RAILS_CLASS, 'flex min-w-0 flex-1')}>
            <aside
              ref={sidebar}
              aria-label={m['docs.nav.browse']()}
              className={DOCS_SIDEBAR_CLASS}
            >
              <DocsSidebar tab={tab} onSearch={search} />
            </aside>
            <main id={DOCS_MAIN_ID} tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
              <Suspense fallback={<DocsLoading />}>{children}</Suspense>
            </main>
          </div>
        </div>
        <DocsSearch open={searching} onOpenChange={setSearching} />
        <Sheet open={browsing} onOpenChange={setBrowsing}>
          <SheetContent side="left" className="flex w-[19rem] max-w-[86vw] flex-col gap-0 p-0">
            <SheetTitle className="sr-only">{m['docs.nav.browse']()}</SheetTitle>
            <SheetDescription className="sr-only">{m['docs.nav.browseBody']()}</SheetDescription>
            <div className="shrink-0 border-b p-3">
              <DocsTabs active={tab.id} stacked />
            </div>
            <DocsSidebar tab={tab} onSearch={search} onNavigate={() => setBrowsing(false)} />
          </SheetContent>
        </Sheet>
      </DocsTesterProvider>
    </IconContext.Provider>
  )
}
