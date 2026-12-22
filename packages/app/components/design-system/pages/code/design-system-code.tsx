import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_BRAND_ICONS,
  DESIGN_SYSTEM_CODE_EDITOR_HANDLER,
  DESIGN_SYSTEM_CODE_EDITOR_JSON,
  DESIGN_SYSTEM_CODE_FILES,
  DESIGN_SYSTEM_CODE_LIST_SAMPLES,
  DESIGN_SYSTEM_CODE_LONG,
  DESIGN_SYSTEM_CODE_MARKS,
  DESIGN_SYSTEM_CODE_RESPONSE,
  DESIGN_SYSTEM_CODE_SEND_SAMPLES,
  DESIGN_SYSTEM_CODE_TABS,
  DESIGN_SYSTEM_CODE_TAB_DEFAULT,
  DESIGN_SYSTEM_CODE_TOKENS,
  DESIGN_SYSTEM_TERMINAL,
} from '@/constants/design-system-code'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { CodeSamples } from '@repo/ui/components/code-samples'
import { CodeTabList } from '@repo/ui/components/code-tab-list'
import { CodeTokens } from '@repo/ui/components/code-tokens'
import { CopyButton } from '@repo/ui/components/copy-button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { TerminalFigure } from '@repo/ui/components/terminal-figure'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useState } from 'react'

export function DesignSystemCode() {
  const [tab, setTab] = useState(DESIGN_SYSTEM_CODE_TAB_DEFAULT)
  const [draft, setDraft] = useState(DESIGN_SYSTEM_CODE_EDITOR_JSON)
  const [payload, setPayload] = useState('')
  const shown = DESIGN_SYSTEM_CODE_TABS.find((candidate) => candidate.value === tab)

  return (
    <>
      <DesignSystemExample
        title="Code samples"
        uses={['code-samples']}
        note="<CodeSamples samples> one sample per language, the choice is remembered"
        className="bg-background"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-2"
      >
        <CodeSamples samples={DESIGN_SYSTEM_CODE_SEND_SAMPLES} />
        <CodeSamples samples={DESIGN_SYSTEM_CODE_LIST_SAMPLES} />
        <p className="text-muted-foreground text-support leading-5 lg:col-span-2">
          Pick a language in one figure and the other follows, on this page and after a reload.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Code tabs"
        uses={['code-tab-list']}
        note="<CodeTabList items value onValueChange label>"
        className="bg-background"
        bodyClassName="block max-w-2xl p-4"
      >
        {shown ? (
          <CodeFigure
            code={shown.code}
            language={shown.language}
            caption={
              <CodeTabList
                items={DESIGN_SYSTEM_CODE_TABS}
                value={shown.value}
                onValueChange={setTab}
                label="Part of the exchange"
              />
            }
            actions={<CopyButton value={shown.code} label={`Copy the ${shown.label} sample`} />}
          />
        ) : null}
      </DesignSystemExample>
      <DesignSystemExample
        title="File caption"
        uses={['code-file-caption']}
        note="<CodeFileCaption name icon>"
        className="bg-background"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-3"
      >
        {DESIGN_SYSTEM_CODE_FILES.map((file) => (
          <CodeFigure
            key={file.name}
            code={file.code}
            language={file.language}
            plain={!file.language}
            caption={<CodeFileCaption name={file.name} icon={file.icon} />}
            actions={<CopyButton value={file.code} label={`Copy ${file.name}`} />}
          />
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Long file"
        uses={['code-figure']}
        note="<CodeFigure fold>"
        className="bg-background"
        bodyClassName="grid items-start gap-4 p-4"
      >
        <CodeFigure
          code={DESIGN_SYSTEM_CODE_LONG}
          language={CODE_LANGUAGES.JSON}
          caption="emails.json"
          actions={<CopyButton value={DESIGN_SYSTEM_CODE_LONG} label="Copy emails.json" />}
          fold
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Terminal"
        uses={['terminal-figure']}
        note="<TerminalFigure sessions label> a command, what it printed, and a copy button for the command alone"
        className="bg-background"
        bodyClassName="block max-w-2xl p-4"
      >
        <TerminalFigure sessions={DESIGN_SYSTEM_TERMINAL} label="Terminal" />
      </DesignSystemExample>
      <DesignSystemExample
        title="Code editor"
        uses={['code-editor']}
        note="<CodeEditor value onValueChange language> readOnly · disabled · placeholder"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-2"
      >
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">Editable</p>
          <div className="bg-background overflow-hidden rounded-lg border">
            <CodeEditor
              value={draft}
              onValueChange={setDraft}
              language={CODE_LANGUAGES.JSON}
              label="Automation as JSON"
              className="h-60"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">Read only</p>
          <div className="bg-background overflow-hidden rounded-lg border">
            <CodeEditor
              value={DESIGN_SYSTEM_CODE_EDITOR_HANDLER}
              onValueChange={() => undefined}
              language={CODE_LANGUAGES.TS}
              label="Webhook handler"
              readOnly
              className="h-60"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">Empty, with a placeholder</p>
          <div className="bg-background overflow-hidden rounded-lg border">
            <CodeEditor
              value={payload}
              onValueChange={setPayload}
              language={CODE_LANGUAGES.JSON}
              label="Webhook payload"
              placeholder="Paste a webhook payload"
              className="h-44"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <p className="text-muted-foreground text-support leading-5">Disabled</p>
          <div className="bg-background overflow-hidden rounded-lg border">
            <CodeEditor
              value={DESIGN_SYSTEM_CODE_RESPONSE}
              onValueChange={() => undefined}
              language={CODE_LANGUAGES.JSON}
              label="Response while a request is running"
              disabled
              className="h-44"
            />
          </div>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Language marks"
        uses={['docs/language-mark']}
        note="<LanguageMark language> a logo, a tile, or the first two letters"
        bodyClassName="flex flex-wrap items-center gap-x-5 gap-y-3 p-6"
      >
        {DESIGN_SYSTEM_CODE_MARKS.map(({ mark, label }) => (
          <span key={mark} className="flex items-center gap-2 text-sm">
            <LanguageMark language={mark} />
            {label}
          </span>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Brand icons"
        uses={['docs/language-mark']}
        note="BRAND_ICONS · a mark in one colour, wherever an icon goes"
        bodyClassName="flex flex-wrap items-center gap-x-5 gap-y-4 p-6"
      >
        {DESIGN_SYSTEM_BRAND_ICONS.map(({ id, icon: Mark }) => (
          <span key={id} className="flex items-center gap-2 font-mono text-xs">
            <Mark aria-hidden className="size-4 shrink-0" />
            {id}
          </span>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Token colours"
        uses={['code-tokens']}
        note="<CodeTokens tokens breakable> · hole is the part a reader replaces"
        bodyClassName="flex flex-wrap items-center gap-x-5 gap-y-3 p-6 font-mono text-[13px]"
      >
        {DESIGN_SYSTEM_CODE_TOKENS.map((token) => (
          <code key={token.kind} className="font-code">
            <CodeTokens tokens={[token]} />
          </code>
        ))}
      </DesignSystemExample>
    </>
  )
}
