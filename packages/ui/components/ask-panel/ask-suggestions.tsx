import { Button } from '#ui/components/button'
import { Kbd } from '#ui/components/kbd'
import { ASK_COLUMN_CLASS } from '#ui/constants/ask'
import { SHELL_NAV_LABEL_CLASS } from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { AskSuggestionsProps } from '#ui/types/interfaces/ask'

export function AskSuggestions({
  label,
  suggestions,
  disabled = false,
  onPick,
}: AskSuggestionsProps) {
  return (
    <div className="shrink-0 px-2 pb-2">
      <div className={ASK_COLUMN_CLASS}>
        {label ? <p className={SHELL_NAV_LABEL_CLASS}>{label}</p> : null}
        <ul className="@2xl:grid-cols-2 grid gap-0.5">
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id} className="min-w-0">
              <Button
                type="button"
                variant="quiet"
                size="sm"
                disabled={disabled}
                onClick={() => onPick(suggestion)}
                className={cn('h-9 w-full justify-start gap-2.5 px-2 text-left text-sm font-normal')}
              >
                <Kbd keys={String(index + 1)} size="sm" />
                {suggestion.icon ? <suggestion.icon className="shrink-0" /> : null}
                <span className="min-w-0 flex-1 truncate">{suggestion.label}</span>
                {suggestion.tag ? (
                  <span className="text-muted-foreground shrink-0 text-xs font-medium">
                    {suggestion.tag}
                  </span>
                ) : null}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
