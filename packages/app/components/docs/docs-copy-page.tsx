import { DocsCopyLabel } from '@/components/docs/docs-copy-label'
import { DOCS_COPIED_MS, DOCS_COPY_ICON_CLASS, DOCS_COPY_MENU_CLASS } from '@/constants/docs'
import { DOCS_MCP_PATH } from '@/constants/docs-nav'
import {
  MARKDOWN_ASSISTANTS,
  MARKDOWN_BLOB_TYPE,
  MARKDOWN_NEW_TAB,
  MARKDOWN_NEW_TAB_FEATURES,
} from '@/constants/markdown'
import { markdownAssistantUrl, markdownPathOf } from '@/lib/markdown'
import type { DocsCopyPageProps } from '@/types/interfaces/docs'
import type { MarkdownAssistant } from '@/types/interfaces/markdown'
import { CaretDown, ChatCircleDots, Check, Copy, MarkdownLogo } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Hint } from '@repo/ui/components/hint'
import { NewTabMark } from '@repo/ui/components/new-tab-mark'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { EDGE_MENU_CLASS, EDGE_MENU_ITEM_CLASS, FEATURE_TONES } from '@repo/ui/constants/tones'
import { copyWhenReady } from '@repo/ui/lib/copy-when-ready'
import { cn } from '@repo/ui/lib/utils'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

export function DocsCopyPage({ markdown }: DocsCopyPageProps) {
  const { pathname } = useLocation()
  const [copied, setCopied] = useState(false)
  const twin = markdownPathOf(pathname)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), DOCS_COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = () => {
    copyWhenReady(Promise.resolve(markdown(window.location.origin)))
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  const ask = (assistant: MarkdownAssistant) => {
    const prompt = m['docs.copy.prompt']({ url: `${window.location.origin}${twin}` })
    window.open(
      markdownAssistantUrl(assistant, prompt),
      MARKDOWN_NEW_TAB,
      MARKDOWN_NEW_TAB_FEATURES,
    )
  }

  const drawnHere = async () => {
    const file = new Blob([await markdown(window.location.origin)], { type: MARKDOWN_BLOB_TYPE })
    window.open(URL.createObjectURL(file), MARKDOWN_NEW_TAB, MARKDOWN_NEW_TAB_FEATURES)
  }

  return (
    <div className="flex shrink-0 items-stretch">
      <Hint label={m['docs.copy.hint']()}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={copy}
          className="rounded-r-none max-sm:px-2"
        >
          {copied ? <Check /> : <Copy />}
          <span aria-live="polite" className="max-sm:sr-only">
            {copied ? m['docs.copy.copied']() : m['docs.copy.page']()}
          </span>
        </Button>
      </Hint>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={m['docs.copy.more']()}
            className="group/more -ml-px rounded-l-none px-1.5"
          >
            <CaretDown className="transition-hover group-data-[state=open]/more:rotate-180" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          data-tone={FEATURE_TONES.NEUTRAL}
          className={cn(EDGE_MENU_CLASS, DOCS_COPY_MENU_CLASS)}
        >
          <DropdownMenuItem onSelect={copy} className={EDGE_MENU_ITEM_CLASS}>
            <Copy className={DOCS_COPY_ICON_CLASS} />
            <DocsCopyLabel title={m['docs.copy.page']()} line={m['docs.copy.copyLine']()} />
          </DropdownMenuItem>
          <DropdownMenuItem asChild className={EDGE_MENU_ITEM_CLASS}>
            <a
              href={twin}
              target={MARKDOWN_NEW_TAB}
              rel="noopener noreferrer"
              className="no-underline"
              onClick={(event) => {
                if (!import.meta.env.DEV) return
                event.preventDefault()
                void drawnHere()
              }}
            >
              <MarkdownLogo className={DOCS_COPY_ICON_CLASS} />
              <DocsCopyLabel title={m['docs.copy.viewTitle']()} line={m['docs.copy.viewLine']()} />
            </a>
          </DropdownMenuItem>
          {MARKDOWN_ASSISTANTS.map((assistant) => (
            <DropdownMenuItem
              key={assistant.id}
              onSelect={() => ask(assistant)}
              className={EDGE_MENU_ITEM_CLASS}
            >
              {assistant.mark ? (
                <LanguageMark language={assistant.mark} className={DOCS_COPY_ICON_CLASS} />
              ) : (
                <ChatCircleDots className={DOCS_COPY_ICON_CLASS} />
              )}
              <DocsCopyLabel
                title={m['docs.copy.askTitle']({ assistant: assistant.name })}
                line={m['docs.copy.askLine']()}
              />
              <NewTabMark className="ml-auto mt-0.5" />
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild className={EDGE_MENU_ITEM_CLASS}>
            <Link to={DOCS_MCP_PATH} className="no-underline">
              <BRAND_ICONS.MCP className={DOCS_COPY_ICON_CLASS} />
              <DocsCopyLabel title={m['docs.copy.mcpTitle']()} line={m['docs.copy.mcpLine']()} />
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
