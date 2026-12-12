import {
  DASHBOARD_TEMPLATE_VARIABLES_EMPTY,
  DASHBOARD_TEMPLATE_VARIABLES_EMPTY_HINT,
  DASHBOARD_TEMPLATE_VARIABLES_HINT,
  DASHBOARD_TEMPLATE_VARIABLES_TITLE,
  DASHBOARD_TEMPLATE_VARIABLE_PLACEHOLDER,
  templateVariableLabel,
} from '@/constants/dashboard-studio'
import type { DashboardTemplateVariablesProps } from '@/types/interfaces/dashboard-studio'
import { BracketsCurly } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { Input } from '@repo/ui/components/input'

export function DashboardTemplateVariables({
  names,
  defaults,
  onChange,
}: DashboardTemplateVariablesProps) {
  return (
    <section
      aria-label={DASHBOARD_TEMPLATE_VARIABLES_TITLE()}
      className="@container flex max-h-60 flex-col"
    >
      <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-4 px-3 pt-2.5">
        <h3 className="text-foreground text-support font-medium">
          {DASHBOARD_TEMPLATE_VARIABLES_TITLE()}
        </h3>
        <p className="text-muted-foreground text-caption">{DASHBOARD_TEMPLATE_VARIABLES_HINT()}</p>
      </div>
      {names.length === 0 ? (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={BracketsCurly}
          title={DASHBOARD_TEMPLATE_VARIABLES_EMPTY()}
          description={DASHBOARD_TEMPLATE_VARIABLES_EMPTY_HINT()}
        />
      ) : (
        <ScrollFade className="grid gap-1.5 px-3 pb-3 pt-2 @xl:grid-cols-2">
          {names.map((name) => (
            <label key={name} className="flex min-w-0 items-center gap-2">
              <code className="text-muted-foreground text-caption w-28 shrink-0 truncate font-mono">
                {name}
              </code>
              <Input
                size="sm"
                value={defaults[name] ?? ''}
                placeholder={DASHBOARD_TEMPLATE_VARIABLE_PLACEHOLDER()}
                aria-label={templateVariableLabel(name)}
                autoComplete="off"
                onChange={(event) => onChange({ ...defaults, [name]: event.target.value })}
              />
            </label>
          ))}
        </ScrollFade>
      )}
    </section>
  )
}
