import { DESIGN_SYSTEM_IMPORT_PREFIX } from '@/constants/design-system'
import { DESIGN_SYSTEM_COMPONENT_EXPORTS } from '@/constants/design-system-inventory.generated'
import type { DesignSystemImportChipProps } from '@/types/interfaces/design-system'
import { CopyButton } from '@repo/ui/components/copy-button'

export function DesignSystemImportChip({ file }: DesignSystemImportChipProps) {
  const path = `${DESIGN_SYSTEM_IMPORT_PREFIX}${file}`
  const names = DESIGN_SYSTEM_COMPONENT_EXPORTS[file] ?? []
  const statement = names.length > 0 ? `import { ${names.join(', ')} } from '${path}'` : path

  return (
    <span
      title={statement}
      className="text-muted-foreground inline-flex h-6 items-center rounded-md border pl-2 font-mono text-xs"
    >
      {file}
      <CopyButton
        value={statement}
        reveal={false}
        label={`Copy the import of ${file}`}
        className="size-6"
      />
    </span>
  )
}
