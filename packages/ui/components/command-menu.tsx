import { Dialog, DialogContent, DialogTitle } from '#ui/components/dialog'
import { Kbd } from '#ui/components/kbd'
import { SearchList } from '#ui/components/search-list'
import {
  COMMAND_MENU_CLASS,
  COMMAND_MENU_FIELD_CLASS,
  COMMAND_MENU_FIELD_WRAP_CLASS,
  COMMAND_MENU_LIST_CLASS,
  COMMAND_MENU_OPTION_CLASS,
} from '#ui/constants/shell'
import { KBD_SEPARATORS } from '#ui/constants/ui'
import { useCurrentPage } from '#ui/hooks/use-current-page'
import type { CommandMenuItem, CommandMenuProps } from '#ui/types/interfaces/shell'

const commandHaystacks = (item: CommandMenuItem) => [item.label, item.hint, ...(item.keywords ?? [])]

const commandKey = (item: CommandMenuItem) => item.id

export function CommandMenu({
  open,
  onOpenChange,
  sections,
  onSelect,
  title,
  placeholder,
  emptyLabel,
  hints,
}: CommandMenuProps) {
  const isCurrent = useCurrentPage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        framed={false}
        hideClose
        aria-describedby={undefined}
        className={COMMAND_MENU_CLASS}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <SearchList
          sections={sections}
          itemKey={commandKey}
          haystacks={commandHaystacks}
          renderItem={(item) => {
            const Icon = item.icon

            return (
              <span
                data-current={isCurrent(item.href) || undefined}
                className="flex min-w-0 flex-1 items-center gap-2.5"
              >
                {Icon ? <Icon aria-hidden className="text-muted-foreground size-4 shrink-0" /> : null}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.hint ? (
                  <span className="text-muted-foreground shrink-0 text-support leading-5">{item.hint}</span>
                ) : null}
                {item.keys ? <Kbd keys={item.keys} className="shrink-0" /> : null}
              </span>
            )
          }}
          onSelect={(item) => {
            onOpenChange(false)
            if (isCurrent(item.href)) return
            item.onSelect?.()
            onSelect?.(item)
          }}
          placeholder={placeholder}
          ariaLabel={title}
          emptyLabel={emptyLabel}
          className="min-h-0 flex-1"
          fieldWrapClassName={COMMAND_MENU_FIELD_WRAP_CLASS}
          fieldClassName={COMMAND_MENU_FIELD_CLASS}
          listClassName={COMMAND_MENU_LIST_CLASS}
          optionClassName={COMMAND_MENU_OPTION_CLASS}
        />
        {hints?.length ? (
          <div className="text-muted-foreground pointer-coarse:hidden flex shrink-0 items-center gap-4 border-t px-3 py-2 text-support leading-5">
            {hints.map((hint) => (
              <span key={hint.id} className="flex items-center gap-1.5">
                <Kbd keys={hint.keys} separator={KBD_SEPARATORS.NONE} />
                {hint.label}
              </span>
            ))}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
