import { DesignSystemExample } from '@/components/design-system/design-system-example'
import type { DesignSystemSwatchRowProps } from '@/types/interfaces/design-system'

export function DesignSystemSwatchRow({ group }: DesignSystemSwatchRowProps) {
  return (
    <DesignSystemExample title={group.title} bodyClassName="block">
      <p className="text-muted-foreground mb-5 max-w-2xl text-sm leading-5">{group.note}</p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-x-3 gap-y-5">
        {group.swatches.map((swatch) => (
          <li key={swatch.variable} className="min-w-0">
            <span
              aria-hidden
              className="block h-12 rounded-md border"
              style={{ backgroundColor: `var(${swatch.variable})` }}
            />
            <span className="mt-2 block truncate text-support leading-5 font-medium">{swatch.name}</span>
            <span className="text-muted-foreground block truncate font-mono text-[11px]">
              {swatch.utility}
            </span>
          </li>
        ))}
      </ul>
    </DesignSystemExample>
  )
}
