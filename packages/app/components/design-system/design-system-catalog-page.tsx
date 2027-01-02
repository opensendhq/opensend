import { DESIGN_SYSTEM_GROUPS } from '@/constants/design-system'
import { DESIGN_SYSTEM_PAGES } from '@/constants/design-system-pages'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Suspense } from 'react'
import { useParams } from 'react-router'

export function DesignSystemCatalogPage() {
  const { page } = useParams()
  const entry = DESIGN_SYSTEM_PAGES.find((candidate) => candidate.id === page)

  if (!entry) {
    return (
      <EmptySlot
        tone="search"
        title="There is no such page"
        description="That page does not exist."
        action={{ label: 'Back to the overview', href: DESIGN_SYSTEM_APP_PATHS.HOME }}
      />
    )
  }

  const group = DESIGN_SYSTEM_GROUPS.find((candidate) => candidate.id === entry.group)

  return (
    <ShellPage
      key={entry.id}
      eyebrow={group?.title}
      title={entry.title}
      description={entry.description}
    >
      <div className="flex flex-col gap-5">
        {entry.blocks.map((block) => (
          <Suspense key={block.id} fallback={null}>
            <block.Component />
          </Suspense>
        ))}
      </div>
    </ShellPage>
  )
}
