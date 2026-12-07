import type { AdminSignInPartProps } from '@/types/interfaces/admin'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@repo/app/constants/dashboard-sign-in'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { useId } from 'react'

export function AdminSignInEmail({ state }: AdminSignInPartProps) {
  const emailId = useId()
  const problemId = useId()
  const off = !state.options.signIn

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!off) state.askForCode()
      }}
    >
      <Field
        label={m['admin.signIn.emailLabel']()}
        htmlFor={emailId}
        error={state.problem}
        errorId={problemId}
        collapseError
      >
        <Input
          id={emailId}
          type="email"
          name="email"
          autoComplete="email"
          autoFocus
          placeholder={m['admin.signIn.emailPlaceholder']()}
          value={state.email}
          disabled={off}
          aria-invalid={state.problem ? true : undefined}
          aria-describedby={problemId}
          onChange={(event) => state.setEmail(event.target.value)}
        />
      </Field>
      <Button type="submit" isLoading={state.busy} disabled={off}>
        {m['admin.signIn.continue']()}
        <Kbd
          aria-hidden
          keys={DASHBOARD_SIGN_IN_ENTER_KEY}
          tone="inverted"
          className="hidden sm:inline-flex"
        />
      </Button>
    </form>
  )
}
