import type { DashboardMailLinkProps } from '@/types/interfaces/dashboard-mail-editor'
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover'
import { toggleVariants } from '@repo/ui/components/toggle'
import { DASHBOARD_LINK_PLACEHOLDER } from '@/constants/dashboard-placeholders'
import { LinkBreak, LinkSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { mailLinkOf } from '@/lib/mail-writing'
import { Input } from '@repo/ui/components/input'
import { Hint } from '@repo/ui/components/hint'
import { MAIL_LINK_KEY, MAIL_LINK_KEYS } from '@/constants/dashboard-mail-editor'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { useEffect, useState } from 'react'

export function DashboardMailLink({ editor, disabled }: DashboardMailLinkProps) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const active = editor.isActive('link')
  const href = mailLinkOf(typed)

  const show = useLatestCallback(() => {
    const current: unknown = editor.getAttributes('link').href
    setTyped(typeof current === 'string' ? current : '')
    setOpen(true)
  })

  useEffect(() => {
    const { dom } = editor.view
    const press = (event: KeyboardEvent) => {
      if (event.shiftKey || event.altKey || !(event.metaKey || event.ctrlKey)) return
      if (event.key.toLowerCase() !== MAIL_LINK_KEY) return
      event.preventDefault()
      show()
    }
    dom.addEventListener('keydown', press)
    return () => dom.removeEventListener('keydown', press)
  }, [editor, show])

  const apply = () => {
    if (!href) return
    const chain = editor.chain().focus().extendMarkRange('link')
    if (editor.state.selection.empty && !active) {
      chain
        .insertContent({
          type: 'text',
          text: typed.trim(),
          marks: [{ type: 'link', attrs: { href } }],
        })
        .run()
    } else chain.setLink({ href }).run()
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) show()
        else setOpen(false)
      }}
    >
      <Hint label={m['dashboard.composer.tools.link']()} keys={MAIL_LINK_KEYS}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={m['dashboard.composer.tools.link']()}
            aria-pressed={active}
            disabled={disabled}
            className={toggleVariants({ size: 'sm' })}
          >
            <LinkSimple />
          </button>
        </PopoverTrigger>
      </Hint>
      <PopoverContent
        align="start"
        className="w-80 p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          editor.commands.focus()
        }}
      >
        <div className="flex items-center gap-2">
          <Input
            size="sm"
            autoFocus
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              event.stopPropagation()
              apply()
            }}
            placeholder={DASHBOARD_LINK_PLACEHOLDER()}
            aria-label={m['dashboard.composer.tools.linkAddress']()}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="button" size="sm" disabled={!href} onClick={apply}>
            {m['dashboard.composer.tools.linkApply']()}
          </Button>
          {active ? (
            <Hint label={m['dashboard.composer.tools.linkRemove']()}>
              <Button
                type="button"
                size="iconSmall"
                variant="ghost"
                aria-label={m['dashboard.composer.tools.linkRemove']()}
                onClick={() => {
                  editor.chain().focus().extendMarkRange('link').unsetLink().run()
                  setOpen(false)
                }}
              >
                <LinkBreak />
              </Button>
            </Hint>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  )
}
