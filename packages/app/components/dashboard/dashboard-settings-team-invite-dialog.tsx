import {
  DASHBOARD_SETTINGS_ASSIGNABLE_ROLES,
  DASHBOARD_SETTINGS_DEFAULT_ROLE,
  DASHBOARD_SETTINGS_FIELD_LABEL_CLASS,
  DASHBOARD_SETTINGS_INVITE_DESCRIPTION,
  DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION,
  DASHBOARD_SETTINGS_ROLE_DETAILS,
} from '@/constants/dashboard-settings'
import type { DashboardSettingsTeamInviteDialogProps } from '@/types/interfaces/dashboard-settings'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { EMAIL } from '@repo/ui/constants/lib'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useId, useState } from 'react'

export function DashboardSettingsTeamInviteDialog({
  linked,
  open,
  onOpenChange,
  members,
  invited,
  busy,
  onInvite,
}: DashboardSettingsTeamInviteDialogProps) {
  const emailId = useId()
  const problemId = useId()
  const roleId = useId()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState(DASHBOARD_SETTINGS_DEFAULT_ROLE)
  const [problem, setProblem] = useState('')

  useResetOnOpen(open, () => {
    setEmail('')
    setRole(DASHBOARD_SETTINGS_DEFAULT_ROLE)
    setProblem('')
  })

  const pickRole = (value: string) => {
    const next = DASHBOARD_SETTINGS_ASSIGNABLE_ROLES.find(
      (candidate) => candidate === value,
    )
    if (next) setRole(next)
  }

  const invite = () => {
    if (busy) return
    const address = email.trim().toLowerCase()
    if (!EMAIL.test(address)) {
      setProblem('Enter a full email address, like name@example.com.')
      return
    }
    if (members.includes(address)) {
      setProblem(`${address} is already in this workspace.`)
      return
    }
    if (invited.includes(address)) {
      setProblem(`${address} already has an invitation. Send it again from the list.`)
      return
    }
    onInvite(address, role)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle="Team"
        onFormSubmit={invite}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={busy}>
              <PaperPlaneTilt />
              Send invitation
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>Invite someone</DialogTitle>
          <DialogDescription>
            {linked
              ? DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION
              : DASHBOARD_SETTINGS_INVITE_DESCRIPTION}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Field
            label="Email"
            htmlFor={emailId}
            error={problem}
            errorId={problemId}
            collapseError
            labelClassName={DASHBOARD_SETTINGS_FIELD_LABEL_CLASS}
          >
            <Input
              id={emailId}
              type="email"
              autoFocus
              autoComplete="off"
              placeholder="name@example.com"
              value={email}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problemId}
              onChange={(event) => {
                setEmail(event.target.value)
                setProblem('')
              }}
            />
          </Field>
          <Field
            label="Role"
            htmlFor={roleId}
            collapseError
            labelClassName={DASHBOARD_SETTINGS_FIELD_LABEL_CLASS}
          >
            <Select value={role} onValueChange={pickRole}>
              <SelectTrigger id={roleId} aria-label="Role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-(--radix-select-trigger-width)">
                {DASHBOARD_SETTINGS_ASSIGNABLE_ROLES.map((option) => (
                  <SelectItem
                    key={option}
                    value={option}
                    description={DASHBOARD_SETTINGS_ROLE_DETAILS[option].summary}
                  >
                    {DASHBOARD_SETTINGS_ROLE_DETAILS[option].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  )
}
