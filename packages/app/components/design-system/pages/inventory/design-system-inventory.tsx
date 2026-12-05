import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemInventoryChip } from '@/components/design-system/design-system-inventory-chip'
import {
  DESIGN_SYSTEM_COMPONENT_FILES,
  DESIGN_SYSTEM_COVERAGE,
} from '@/constants/design-system-inventory.generated'
import { DESIGN_SYSTEM_PAGES } from '@/constants/design-system-pages'

export function DesignSystemInventory() {
  const drawn = DESIGN_SYSTEM_COMPONENT_FILES.filter((file) => DESIGN_SYSTEM_COVERAGE[file])
  const waiting = DESIGN_SYSTEM_COMPONENT_FILES.filter(
    (file) => !DESIGN_SYSTEM_COVERAGE[file] && !file.includes('/'),
  )
  const parts = DESIGN_SYSTEM_COMPONENT_FILES.filter(
    (file) => !DESIGN_SYSTEM_COVERAGE[file] && file.includes('/'),
  )

  return (
    <>
      <p className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span>
          {DESIGN_SYSTEM_COMPONENT_FILES.length} files in the shared package, {drawn.length} drawn
          on a page.
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="bg-foreground size-1.5 rounded-full" />
          Drawn. The name opens its page.
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="bg-gray-8 size-1.5 rounded-full" />
          Takes the tokens, no example yet
        </span>
      </p>
      {DESIGN_SYSTEM_PAGES.map((page) => {
        const files = drawn.filter((file) => DESIGN_SYSTEM_COVERAGE[file] === page.id)

        return files.length > 0 ? (
          <DesignSystemExample
            key={page.id}
            title={page.title}
            note={`${files.length} drawn`}
            bodyClassName="gap-1.5 p-4"
          >
            {files.map((file) => (
              <DesignSystemInventoryChip key={file} file={file} page={page.id} />
            ))}
          </DesignSystemExample>
        ) : null
      })}
      {waiting.length > 0 ? (
        <DesignSystemExample
          title="Not drawn yet"
          note={`${waiting.length} components`}
          bodyClassName="gap-1.5 p-4"
        >
          {waiting.map((file) => (
            <DesignSystemInventoryChip key={file} file={file} />
          ))}
        </DesignSystemExample>
      ) : null}
      {parts.length > 0 ? (
        <DesignSystemExample
          title="Parts of the components above"
          note={`${parts.length} files`}
          bodyClassName="gap-1.5 p-4"
        >
          {parts.map((file) => (
            <DesignSystemInventoryChip key={file} file={file} />
          ))}
        </DesignSystemExample>
      ) : null}
    </>
  )
}
