import type { AdminSignInPartProps } from '@/types/interfaces/admin'
import { ArrowLeft } from '@phosphor-icons/react'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@repo/app/constants/dashboard-sign-in'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { OtpCodeInput } from '@repo/ui/components/otp-code-input'
import { useEffect, useRef } from 'react'

export function AdminSignInCode({ state }: AdminSignInPartProps) {
  const submit = useRef<HTMLButtonElement>(null)
  const { prefilled, attempt } = state

  useEffect(() => {
    if (prefilled) submit.current?.focus()
  }, [prefilled, attempt])

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        state.confirmCode()
      }}
    >
      {state.localCode ? (
        <Notice>{m['admin.signIn.localCode']({ code: state.localCode })}</Notice>
      ) : null}
      <OtpCodeInput
        key={attempt}
        value={state.code}
        onChange={state.setCode}
        onComplete={prefilled ? undefined : (code) => state.confirmCode(code)}
        autoFocus={!prefilled}
        label={m['admin.signIn.codeLabel']()}
      />
      {state.problem ? (
        <p role="alert" className="text-destructive text-support leading-5">
          {state.problem}
        </p>
      ) : null}
      <Button ref={submit} type="submit" isLoading={state.busy}>
        {m['admin.signIn.submit']()}
        <Kbd
          aria-hidden
          keys={DASHBOARD_SIGN_IN_ENTER_KEY}
          tone="inverted"
          className="hidden sm:inline-flex"
        />
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="quiet" size="sm" onClick={state.startAgain}>
          <ArrowLeft />
          {m['admin.signIn.anotherAddress']()}
        </Button>
        <Button
          type="button"
          variant="quiet"
          size="sm"
          disabled={state.busy || state.waitSeconds > 0}
          onClick={state.askForCode}
        >
          {state.waitSeconds > 0
            ? m['admin.signIn.sendAgainIn']({ seconds: state.waitSeconds })
            : m['admin.signIn.sendAgain']()}
        </Button>
      </div>
    </form>
  )
}
