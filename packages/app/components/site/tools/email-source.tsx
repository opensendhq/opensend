import { SITE_TOOL_EMAIL_CODE_CLASS, SITE_TOOL_EMAIL_DROP_CLASS } from '@/constants/site-tool-email'
import type { SiteToolEmailSourceProps } from '@/types/interfaces/site-tool-email'
import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { Textarea } from '@repo/ui/components/textarea'
import { FileArrowDown } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { useId, useRef } from 'react'

export function EmailSource({
  title,
  hint,
  choose,
  accept,
  label,
  placeholder,
  note,
  value,
  examples,
  fieldRef,
  children,
  onText,
  onFiles,
  onExample,
}: SiteToolEmailSourceProps) {
  const picker = useRef<HTMLInputElement>(null)
  const textId = useId()

  return (
    <>
      <div className={SITE_TOOL_EMAIL_DROP_CLASS}>
        <FileArrowDown className="text-muted-foreground size-6" />
        <p className="text-foreground mt-1 text-sm leading-5 font-medium">{title}</p>
        <p className="text-muted-foreground text-[13px] leading-5">{hint}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => picker.current?.click()}
          className="mt-3"
        >
          {choose}
        </Button>
        <ImagePicker
          inputRef={picker}
          accept={accept}
          label={choose}
          onFiles={async (given) => onFiles(given)}
        />
      </div>
      {children}
      <Field label={label} htmlFor={textId}>
        <Textarea
          ref={fieldRef}
          id={textId}
          rows={14}
          wrap="off"
          value={value}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          placeholder={placeholder}
          onChange={(event) => onText(event.target.value)}
          className={SITE_TOOL_EMAIL_CODE_CLASS}
        />
      </Field>
      <SiteToolExamples items={examples} onPick={onExample} />
      <p className="text-muted-foreground text-[13px] leading-5">{note}</p>
    </>
  )
}
