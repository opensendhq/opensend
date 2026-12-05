import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_EMPTY_STATES } from '@/constants/design-system-empty-pages'
import { Plus } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'

export function DesignSystemEmptyPages() {
  return (
    <DesignSystemExample
      title="A page with nothing in it yet"
      uses={['empty-slot']}
      note="<EmptySlot icon title description action>"
      className="bg-background"
      bodyClassName="grid gap-4 p-4 md:grid-cols-2 2xl:grid-cols-3"
    >
      {DESIGN_SYSTEM_EMPTY_STATES.map((state) => (
        <EmptySlot
          key={state.title}
          framed
          className="min-h-0 py-10"
          icon={state.icon}
          title={state.title}
          description={state.description}
          action={
            state.action ? { label: state.action, onClick: () => undefined, icon: Plus } : undefined
          }
        />
      ))}
    </DesignSystemExample>
  )
}
