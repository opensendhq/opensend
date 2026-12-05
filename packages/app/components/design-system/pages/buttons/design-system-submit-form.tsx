import { DESIGN_SYSTEM_TOAST_DELAY_MS } from '@/constants/design-system'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DesignSystemSubmitForm() {
  const id = useId()
  const [address, setAddress] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [sending, setSending] = useState(false)
  const to = address.trim()
  const blockedReason = !to
    ? 'Enter an address first.'
    : to.includes('@')
      ? null
      : 'That does not look like an address.'

  const send = async () => {
    if (blockedReason || sending) return
    setSending(true)
    await new Promise<void>((resolve) => setTimeout(resolve, DESIGN_SYSTEM_TOAST_DELAY_MS))
    setSending(false)
    toast.success('Test email sent', { description: `It is on its way to ${to}.` })
  }

  return (
    <form
      noValidate
      className="grid max-w-sm gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <Field
        label="Send a test to"
        htmlFor={id}
        error={attempted ? blockedReason : undefined}
        labelClassName="text-foreground dark:text-foreground"
      >
        <Input
          id={id}
          type="email"
          value={address}
          placeholder="ada@example.com"
          aria-invalid={(attempted && Boolean(blockedReason)) || undefined}
          onChange={(event) => setAddress(event.target.value)}
        />
      </Field>
      <div>
        <SubmitButton
          blockedReason={blockedReason}
          hint="Sends one email to this address."
          isLoading={sending}
          onBlocked={() => setAttempted(true)}
        >
          <PaperPlaneTilt />
          Send test
        </SubmitButton>
      </div>
    </form>
  )
}
