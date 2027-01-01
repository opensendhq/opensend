import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { DKIM_KEY_TYPES } from '@/constants/dkim-key'
import {
  SITE_TOOL_DKIM_EXAMPLES,
  SITE_TOOL_DKIM_FIELDS,
  SITE_TOOL_DKIM_KEY_ERROR_LINES,
  SITE_TOOL_DKIM_NAME_ERROR_LINES,
  SITE_TOOL_DKIM_TYPE_FACES,
} from '@/constants/site-tool-dkim-key-generator'
import type { SiteToolDkimStateProps } from '@/types/interfaces/site-tool-dkim-key-generator'
import { Warning } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { ChoiceChips } from '@repo/ui/components/choice-chips'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Notice } from '@repo/ui/components/notice'
import { useId, useRef } from 'react'
import type { FormEvent } from 'react'

export function DkimKeyGeneratorForm({ state }: SiteToolDkimStateProps) {
  const id = useId()
  const domainField = useRef<HTMLInputElement>(null)
  const selectorField = useRef<HTMLInputElement>(null)
  const { type, domain, selector, domainError, selectorError, error, making, made } = state

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const wrong = state.onMake()
    if (wrong === SITE_TOOL_DKIM_FIELDS.DOMAIN) domainField.current?.focus()
    if (wrong === SITE_TOOL_DKIM_FIELDS.SELECTOR) selectorField.current?.focus()
  }

  return (
    <>
      <form noValidate onSubmit={onSubmit} className="grid gap-5">
        <Field
          label={m['site.tools.dkimKeyGenerator.domainLabel']()}
          hint={
            <span className="text-muted-foreground text-xs">
              {m['site.tools.dkimKeyGenerator.domainHint']()}
            </span>
          }
          htmlFor={`${id}-domain`}
          error={domainError ? SITE_TOOL_DKIM_NAME_ERROR_LINES[domainError]() : undefined}
          errorId={`${id}-domain-error`}
          collapseError
        >
          <Input
            ref={domainField}
            id={`${id}-domain`}
            value={domain}
            inputMode="url"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={m['site.tools.dkimKeyGenerator.domainPlaceholder']()}
            aria-invalid={domainError ? true : undefined}
            aria-describedby={`${id}-domain-error`}
            onChange={(event) => state.onDomain(event.target.value)}
            onBlur={() => state.onLeave(SITE_TOOL_DKIM_FIELDS.DOMAIN)}
          />
        </Field>
        <Field
          label={m['site.tools.dkimKeyGenerator.selectorLabel']()}
          hint={
            <span className="text-muted-foreground text-xs">
              {m['site.tools.dkimKeyGenerator.selectorHint']()}
            </span>
          }
          htmlFor={`${id}-selector`}
          error={selectorError ? SITE_TOOL_DKIM_NAME_ERROR_LINES[selectorError]() : undefined}
          errorId={`${id}-selector-error`}
          collapseError
        >
          <Input
            ref={selectorField}
            id={`${id}-selector`}
            value={selector}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={m['site.tools.dkimKeyGenerator.selectorPlaceholder']()}
            aria-invalid={selectorError ? true : undefined}
            aria-describedby={`${id}-selector-error`}
            onChange={(event) => state.onSelector(event.target.value)}
            onBlur={() => state.onLeave(SITE_TOOL_DKIM_FIELDS.SELECTOR)}
          />
        </Field>
        <div className="grid gap-2">
          <span id={`${id}-type`} className="text-foreground text-sm font-medium">
            {m['site.tools.dkimKeyGenerator.typeLabel']()}
          </span>
          <ChoiceChips
            aria-labelledby={`${id}-type`}
            options={valuesOf(DKIM_KEY_TYPES).map((value) => ({
              value,
              label: SITE_TOOL_DKIM_TYPE_FACES[value].label(),
            }))}
            value={type}
            onValueChange={(next) => {
              const chosen = valuesOf(DKIM_KEY_TYPES).find((value) => value === next)
              if (chosen) state.onType(chosen)
            }}
          />
          <p className="text-muted-foreground text-[13px] leading-5">
            {SITE_TOOL_DKIM_TYPE_FACES[type].line()}
          </p>
        </div>
        <Button type="submit" isLoading={making} className="justify-self-start">
          {made
            ? m['site.tools.dkimKeyGenerator.makeAgain']()
            : m['site.tools.dkimKeyGenerator.make']()}
        </Button>
        <div role="alert" className="empty:hidden">
          {error ? (
            <Notice icon={Warning} tone="bad">
              {SITE_TOOL_DKIM_KEY_ERROR_LINES[error]()}
            </Notice>
          ) : null}
        </div>
      </form>
      <SiteToolExamples
        items={SITE_TOOL_DKIM_EXAMPLES.map(({ id: example, label }) => ({
          id: example,
          label: label(),
        }))}
        onPick={state.onExample}
      />
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.dkimKeyGenerator.need']({ name: PRODUCT_NAME })}
      </p>
    </>
  )
}
