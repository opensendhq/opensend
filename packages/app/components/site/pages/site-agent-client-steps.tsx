import type { SiteAgentClientStepsProps } from '@/types/interfaces/site-agent-clients'

export function SiteAgentClientSteps({ steps, label }: SiteAgentClientStepsProps) {
  return (
    <ol
      aria-label={label}
      className="bg-border rounded-surface shadow-raised grid min-w-0 gap-px overflow-hidden border"
    >
      {steps.map((step, index) => {
        const text = step()

        return (
          <li key={text} className="bg-card flex min-w-0 items-start gap-4 px-5 py-4">
            <span
              aria-hidden
              className="bg-tone text-tone-on flex size-6 shrink-0 items-center justify-center rounded-[5px] font-mono text-xs font-medium"
            >
              {index + 1}
            </span>
            <p className="text-foreground min-w-0 text-[15px] leading-6">{text}</p>
          </li>
        )
      })}
    </ol>
  )
}
