import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_PLAN_CARDS } from '@/constants/design-system-plan-cards'
import { Button } from '@repo/ui/components/button'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { PlanCard } from '@repo/ui/components/plan-card'

export function DesignSystemPlanCards() {
  return (
    <DesignSystemExample
      title="Plan card"
      uses={['plan-card']}
      note="<PlanCard name tag price caption other note lines action actionFirst wide>"
      className="bg-background"
      bodyClassName="block p-4"
    >
      <div className="rounded-surface overflow-hidden border">
        <div className="bg-border grid gap-px sm:grid-cols-2">
          {DESIGN_SYSTEM_PLAN_CARDS.map(({ id, tag, action, current, ...card }) => (
            <PlanCard
              key={id}
              {...card}
              className="bg-card"
              tag={tag ? <MetaChip>{tag}</MetaChip> : undefined}
              actionFirst
              action={
                <Button
                  type="button"
                  variant={current ? 'outline' : undefined}
                  disabled={current}
                  className="w-full"
                >
                  {action}
                </Button>
              }
            />
          ))}
        </div>
      </div>
    </DesignSystemExample>
  )
}
