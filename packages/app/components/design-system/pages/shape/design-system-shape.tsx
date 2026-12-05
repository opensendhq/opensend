import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_ELEVATIONS,
  DESIGN_SYSTEM_RADII,
  DESIGN_SYSTEM_SPACING,
} from '@/constants/design-system'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemShape() {
  return (
    <>
      <DesignSystemExample
        title="Radius"
        bodyClassName="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6"
      >
        {DESIGN_SYSTEM_RADII.map((radius) => (
          <div key={radius.utility} className="min-w-0">
            <div
              aria-hidden
              className={cn('bg-secondary border-input h-16 border', radius.className)}
            />
            <p className="mt-2.5 truncate text-support leading-5 font-medium">{radius.name}</p>
            <p className="text-muted-foreground truncate font-mono text-[11px]">
              {radius.utility} · {radius.value}
            </p>
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Elevation"
        className="bg-background"
        bodyClassName="grid gap-5 p-8 sm:grid-cols-3"
      >
        {DESIGN_SYSTEM_ELEVATIONS.map((elevation) => (
          <div key={elevation.name} className={cn('rounded-surface p-5', elevation.className)}>
            <p className="text-sm font-medium">{elevation.name}</p>
            <p className="text-muted-foreground mt-1 text-support leading-4">{elevation.usage}</p>
            <p className="text-muted-foreground mt-4 font-mono text-[11px]">{elevation.utility}</p>
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Spacing" note="4px grid" bodyClassName="block">
        <ul className="flex flex-col gap-2.5">
          {DESIGN_SYSTEM_SPACING.map((step) => (
            <li key={step.utility} className="flex items-center gap-4">
              <span className="text-muted-foreground w-10 shrink-0 font-mono text-xs">
                {step.utility}
              </span>
              <span aria-hidden className={cn('bg-foreground h-2 rounded-sm', step.className)} />
              <span className="text-muted-foreground font-mono text-xs">{step.pixels}px</span>
            </li>
          ))}
        </ul>
      </DesignSystemExample>
    </>
  )
}
