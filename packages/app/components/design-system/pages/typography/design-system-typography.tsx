import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_FONT_FAMILIES,
  DESIGN_SYSTEM_TYPE_RULES,
  DESIGN_SYSTEM_TYPE_STYLES,
} from '@/constants/design-system'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemTypography() {
  return (
    <>
      <DesignSystemExample title="Families" bodyClassName="grid gap-3 p-4 sm:grid-cols-2">
        {DESIGN_SYSTEM_FONT_FAMILIES.map((family) => (
          <div key={family.name} className="bg-background rounded-lg border p-5">
            <p className={cn('text-4xl tracking-[-0.02em]', family.className)}>{family.name}</p>
            <p className={cn('text-muted-foreground mt-3 text-lg', family.className)}>
              {family.sample}
            </p>
            <p className="text-muted-foreground mt-4 text-support leading-5">{family.role}</p>
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Rules"
        note="what keeps small text readable"
        bodyClassName="grid items-start gap-x-8 gap-y-5 p-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        {DESIGN_SYSTEM_TYPE_RULES.map((rule) => (
          <div key={rule.id}>
            <p className="text-sm font-medium">{rule.title}</p>
            <p className="text-muted-foreground mt-1 text-support leading-5">{rule.detail}</p>
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Scale" bodyClassName="block p-0">
        <ul className="divide-y">
          {DESIGN_SYSTEM_TYPE_STYLES.map((style) => (
            <li
              key={style.name}
              className="grid items-baseline gap-x-6 gap-y-2 px-6 py-5 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <div>
                <p className="text-sm font-medium">{style.name}</p>
                <p className="text-muted-foreground mt-0.5 font-mono text-xs">{style.spec}</p>
              </div>
              <p className={cn('min-w-0 break-words', style.className)}>{style.sample}</p>
            </li>
          ))}
        </ul>
      </DesignSystemExample>
    </>
  )
}
