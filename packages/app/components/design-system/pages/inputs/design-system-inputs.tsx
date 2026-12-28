import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_INPUT_SIZES,
  DESIGN_SYSTEM_SAMPLE_KEY,
  DESIGN_SYSTEM_SAMPLE_PEOPLE,
  DESIGN_SYSTEM_SAMPLE_RECORD,
  DESIGN_SYSTEM_SAMPLE_TOTP_SECRET,
  DESIGN_SYSTEM_SAMPLE_TOTP_URI,
  DESIGN_SYSTEM_SAMPLE_WORKSPACE_ID,
  DESIGN_SYSTEM_UNITS,
} from '@/constants/design-system'
import { ArrowsHorizontal } from '@phosphor-icons/react'
import { CopyButton } from '@repo/ui/components/copy-button'
import { CopyField } from '@repo/ui/components/copy-field'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { OtpCodeInput } from '@repo/ui/components/otp-code-input'
import { PasswordInput } from '@repo/ui/components/password-input'
import { QrCode } from '@repo/ui/components/qr-code'
import { SearchField } from '@repo/ui/components/search-field'
import { Textarea } from '@repo/ui/components/textarea'
import { TokenInput } from '@repo/ui/components/token-input'
import { UnitInput } from '@repo/ui/components/unit-input'
import { recipientsIn } from '@/lib/dashboard-recipients'
import { useState } from 'react'

export function DesignSystemInputs() {
  const [query, setQuery] = useState('')
  const [code, setCode] = useState('')
  const [width, setWidth] = useState<string | undefined>(undefined)
  const [people, setPeople] = useState(DESIGN_SYSTEM_SAMPLE_PEOPLE)
  const [typed, setTyped] = useState('')

  return (
    <>
      <DesignSystemExample
        title="Text input" uses={['input', 'label']}
        note="<Input size>"
        bodyClassName="grid items-end gap-4 md:grid-cols-3"
      >
        {DESIGN_SYSTEM_INPUT_SIZES.map(({ size, label }) => (
          <div key={size} className="grid gap-2">
            <Label htmlFor={`design-system-input-${size}`}>{label}</Label>
            <Input id={`design-system-input-${size}`} size={size} placeholder="you@example.com" />
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="States" uses={['input', 'field']}
        note="disabled · aria-invalid · required"
        bodyClassName="grid items-start gap-4 md:grid-cols-3"
      >
        <div className="grid gap-2">
          <Label htmlFor="design-system-input-filled" required>
            Domain
          </Label>
          <Input
            id="design-system-input-filled"
            placeholder="mail.example.com"
            defaultValue="mail.example.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="design-system-input-disabled">Disabled</Label>
          <Input
            id="design-system-input-disabled"
            disabled
            placeholder="Managed by your team"
            defaultValue="Managed by your team"
          />
        </div>
        <Field
          label="From address"
          htmlFor="design-system-input-invalid"
          error="Enter an address on a verified domain."
          labelClassName="text-foreground dark:text-foreground"
        >
          <Input
            id="design-system-input-invalid"
            aria-invalid
            placeholder="hello@mail.example.com"
            defaultValue="hello@"
          />
        </Field>
      </DesignSystemExample>
      <DesignSystemExample
        title="Specialised fields" uses={['search-field', 'password-input', 'unit-input']}
        bodyClassName="grid items-start gap-4 md:grid-cols-3"
      >
        <div className="grid gap-2">
          <Label>Search</Label>
          <SearchField
            value={query}
            onChange={setQuery}
            shortcut={false}
            aria-label="Search emails"
            placeholder="Search emails"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="design-system-password">Password</Label>
          <PasswordInput id="design-system-password" placeholder="At least 12 characters" />
        </div>
        <div className="grid gap-2">
          <Label>Width</Label>
          <UnitInput
            value={width}
            onChange={setWidth}
            units={DESIGN_SYSTEM_UNITS}
            icon={ArrowsHorizontal}
            placeholder="600"
            aria-label="Width"
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Several values in one field"
        uses={['token-input']}
        note="<TokenInput values text onChange read> · comma, Enter or Tab adds · Backspace removes the last"
        bodyClassName="block"
      >
        <div className="max-w-lg rounded-lg border px-3 py-1.5">
          <TokenInput
            values={people}
            text={typed}
            onChange={(values, text) => {
              setPeople(values)
              setTyped(text)
            }}
            read={recipientsIn}
            label="Recipients"
            placeholder="ada@example.com"
            removeLabel={(value) => `Remove ${value}`}
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Long text and codes" uses={['textarea', 'otp-code-input', 'input-otp']}
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="grid gap-2">
          <Label htmlFor="design-system-textarea">Message</Label>
          <Textarea
            id="design-system-textarea"
            placeholder="Write a short note for the recipient"
          />
        </div>
        <div className="grid gap-2">
          <Label>Verification code</Label>
          <div className="max-w-[320px]">
            <OtpCodeInput value={code} onChange={setCode} label="Verification code" />
          </div>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Copy field" uses={['copy-field', 'copy-button']}
        note="<CopyField variant> · <CopyButton face>Copy</CopyButton>"
        bodyClassName="grid items-start gap-4 md:grid-cols-2"
      >
        <CopyField name="API key" value={DESIGN_SYSTEM_SAMPLE_KEY} />
        <div className="divide-y rounded-lg border px-3">
          <CopyField variant="row" name="TXT" value={DESIGN_SYSTEM_SAMPLE_RECORD} />
          <CopyField variant="row" name="Key" value={DESIGN_SYSTEM_SAMPLE_KEY} />
        </div>
        <div className="grid gap-2 md:col-span-2">
          <Label>Workspace ID</Label>
          <CopyField
            variant="field"
            name="Workspace ID"
            value={DESIGN_SYSTEM_SAMPLE_WORKSPACE_ID}
            className="max-w-md"
          />
          <p className="text-muted-foreground text-support leading-5">
            An ID is always shown this way: a field nobody can type in, with its copy button.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <CopyButton value={DESIGN_SYSTEM_SAMPLE_KEY}>Copy</CopyButton>
          <CopyButton value={DESIGN_SYSTEM_SAMPLE_KEY} face="outline">
            Copy the key
          </CopyButton>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="QR code"
        uses={['qr-code', 'copy-field']}
        note="<QrCode value label> · black on white in both themes, so every camera reads it"
        bodyClassName="flex flex-col items-center gap-4 sm:flex-row sm:items-start"
      >
        <QrCode value={DESIGN_SYSTEM_SAMPLE_TOTP_URI} label="QR code for an authenticator app" />
        <CopyField name="the setup key" value={DESIGN_SYSTEM_SAMPLE_TOTP_SECRET} className="w-full min-w-0 flex-1" />
      </DesignSystemExample>
    </>
  )
}
