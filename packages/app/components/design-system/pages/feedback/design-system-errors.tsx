import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { LedeSkeleton } from '@repo/ui/components/lede-skeleton'

export function DesignSystemErrors() {

  return (
    <>
      
      
      
      <DesignSystemExample
        title="Lede skeleton" uses={['lede-skeleton']}
        note="<LedeSkeleton>"
        bodyClassName="grid max-w-2xl gap-4"
      >
        <LedeSkeleton />
      </DesignSystemExample>
    </>
  )
}
