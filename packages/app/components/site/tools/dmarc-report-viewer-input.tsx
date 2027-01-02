import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { DmarcReportViewerFiles } from '@/components/site/tools/dmarc-report-viewer-files'
import { DMARC_MAX_FILES, DMARC_MAX_MEGABYTES } from '@/constants/dmarc-report'
import {
  SITE_TOOL_DMARC_ACCEPT,
  SITE_TOOL_DMARC_DROP_CLASS,
  SITE_TOOL_DMARC_EXAMPLES,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcFileLine } from '@/lib/dmarc-rows'
import { dmarcNumber } from '@/lib/dmarc-text'
import type { SiteToolDmarcInputProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { FileArrowDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { Textarea } from '@repo/ui/components/textarea'
import { useId, useRef } from 'react'

export function DmarcReportViewerInput({ state }: SiteToolDmarcInputProps) {
  const picker = useRef<HTMLInputElement>(null)
  const textId = useId()
  const errorId = useId()
  const { files, text, pasted, reading, onFiles, onText, onRemove, onExample } = state
  const pastedError = pasted?.error ? dmarcFileLine(pasted) : undefined

  return (
    <>
      <div className={SITE_TOOL_DMARC_DROP_CLASS}>
        <FileArrowDown className="text-muted-foreground size-6" />
        <p className="text-foreground mt-1 text-sm font-medium leading-5">
          {m['site.tools.dmarcReportViewer.dropTitle']()}
        </p>
        <p className="text-muted-foreground text-[13px] leading-5">
          {m['site.tools.dmarcReportViewer.dropHint']()}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={reading}
          onClick={() => picker.current?.click()}
          className="mt-3"
        >
          {m['site.tools.dmarcReportViewer.choose']()}
        </Button>
        <ImagePicker
          inputRef={picker}
          accept={SITE_TOOL_DMARC_ACCEPT}
          label={m['site.tools.dmarcReportViewer.choose']()}
          onFiles={async (given) => onFiles(given)}
        />
      </div>
      {files.length > 0 ? <DmarcReportViewerFiles files={files} onRemove={onRemove} /> : null}
      <Field
        label={m['site.tools.dmarcReportViewer.pasteLabel']()}
        htmlFor={textId}
        error={pastedError}
        errorId={errorId}
        collapseError
      >
        <Textarea
          id={textId}
          rows={9}
          value={text}
          spellCheck={false}
          autoComplete="off"
          placeholder={m['site.tools.dmarcReportViewer.pastePlaceholder']()}
          aria-invalid={pastedError ? true : undefined}
          aria-describedby={errorId}
          onChange={(event) => onText(event.target.value)}
          className="font-mono md:pointer-fine:text-xs"
        />
      </Field>
      <SiteToolExamples
        items={SITE_TOOL_DMARC_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))}
        onPick={onExample}
      />
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.dmarcReportViewer.limit']({
          files: dmarcNumber(DMARC_MAX_FILES),
          size: DMARC_MAX_MEGABYTES,
        })}
      </p>
    </>
  )
}
