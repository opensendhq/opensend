import type { HomepageFactsProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFacts({ facts, className }: HomepageFactsProps) {
  return (
    <Reveal
      as="ul"
      data-cascade="deep"
      className={cn('bg-border grid grid-cols-2 gap-px lg:grid-cols-4', className)}
    >
      {facts.map((fact) => (
        <li key={fact.id} className="bg-background relative px-6 py-7 sm:px-10 lg:px-8">
          <span aria-hidden className="bg-tone absolute left-0 top-7 h-5 w-0.5" />
          <p className="text-foreground text-[15px] font-medium tracking-[-0.01em]">
            {fact.title()}
          </p>
          <p className="text-muted-foreground mt-1.5 text-[14px] leading-[1.5] break-words">
            {fact.line()}
          </p>
        </li>
      ))}
    </Reveal>
  )
}
