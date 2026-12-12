import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DOCS_SCENE_PAGE_CLASS } from '@/constants/docs-scenes'
import type { DocsScenePageProps } from '@/types/interfaces/docs'
import { SearchField } from '@repo/ui/components/search-field'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'

export function DocsScenePage({
  screen,
  description,
  searchLabel,
  searchPlaceholder,
  action,
  toolbar,
  tabs,
  eyebrow,
  title,
  children,
}: DocsScenePageProps) {
  return (
    <ShellPage
      eyebrow={eyebrow}
      title={title ?? DASHBOARD_PAGE_TITLES[screen]?.()}
      description={description}
      className={DOCS_SCENE_PAGE_CLASS}
      actions={action}
      tabs={tabs}
      toolbar={
        <>
          <SearchField
            value=""
            onChange={() => undefined}
            shortcut={false}
            aria-label={searchLabel}
            placeholder={searchPlaceholder}
            className={SEARCH_TOOLBAR_CLASS}
          />
          {toolbar}
        </>
      }
    >
      {children}
    </ShellPage>
  )
}
