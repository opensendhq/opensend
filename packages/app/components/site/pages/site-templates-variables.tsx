import type { SiteTemplatesVariablesProps } from '@/types/interfaces/site-templates'
import { BracketsCurly } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Input } from '@repo/ui/components/input'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'

export function SiteTemplatesVariables({ names, defaults, onChange }: SiteTemplatesVariablesProps) {
  return (
    <section
      aria-label={m['homepage.templates.variables']()}
      className="bg-card shrink-0 border-t px-3 pb-3 pt-2.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <h3 className="text-foreground text-[13px] font-medium">
          {m['homepage.templates.variables']()}
        </h3>
        <p className="text-muted-foreground text-xs">{m['site.templates.studioHint']()}</p>
      </div>
      {names.length === 0 ? (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={BracketsCurly}
          title={m['homepage.templates.noVariables']()}
        />
      ) : (
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {names.map((name) => (
            <label key={name} className="flex min-w-0 items-center gap-2">
              <code className="text-muted-foreground w-16 shrink-0 truncate font-mono text-xs">
                {name}
              </code>
              <Input
                size="sm"
                value={defaults[name] ?? ''}
                placeholder={m['site.templates.studioNoDefault']()}
                aria-label={m['site.templates.studioDefaultOf']({ name })}
                autoComplete="off"
                onChange={(event) => onChange({ ...defaults, [name]: event.target.value })}
              />
            </label>
          ))}
        </div>
      )}
    </section>
  )
}
