import { DashboardTeamInviteFields } from '@/components/dashboard/dashboard-team-invite-fields'
import {
  DASHBOARD_TEAM_FRAME_TITLE,
  DASHBOARD_TEAM_INVITE_SUBMIT,
  DASHBOARD_TEAM_INVITE_TITLE,
} from '@/constants/dashboard-list-copy'
import { DASHBOARD_CREATE_CANCEL } from '@/constants/dashboard-lists'
import {
  DASHBOARD_SETTINGS_ASSIGNABLE_ROLES,
  DASHBOARD_SETTINGS_DEFAULT_ROLE,
  DASHBOARD_SETTINGS_INVITE_DESCRIPTION,
  DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION,
} from '@/constants/dashboard-settings'
import type { DashboardSettingsTeamInviteDialogProps } from '@/types/interfaces/dashboard-settings'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { EMAIL } from '@repo/ui/constants/lib'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useState } from 'react'

export function DashboardSettingsTeamInviteDialog({
  linked,
  open,
  onOpenChange,
  members,
  invited,
  busy,
  onInvite,
}: DashboardSettingsTeamInviteDialogProps) {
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
      setProblem(m['dashboard.settingsTeamInviteDialog.enterAFullEmail']())
      return
    }
    if (members.includes(address)) {
      setProblem(m['dashboard.settingsTeamInviteDialog.isAlreadyInThis']({ address }))
      return
    }
    if (invited.includes(address)) {
      setProblem(m['dashboard.settingsTeamInviteDialog.alreadyHasAnInvitation']({ address }))
      return
    }
    onInvite(address, role)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_TEAM_FRAME_TITLE()}
        onFormSubmit={invite}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_CREATE_CANCEL()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction data-demo="invite-submit" disabled={busy}>
              <PaperPlaneTilt />
              {DASHBOARD_TEAM_INVITE_SUBMIT()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_TEAM_INVITE_TITLE()}</DialogTitle>
          <DialogDescription>
            {linked
              ? DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION()
              : DASHBOARD_SETTINGS_INVITE_DESCRIPTION()}
          </DialogDescription>
        </DialogHeader>
        <DashboardTeamInviteFields
          email={email}
          role={role}
          problem={problem}
          autoFocus
          onEmail={(value) => {
            setEmail(value)
            setProblem('')
          }}
          onRole={pickRole}
        />
      </DialogContent>
    </Dialog>
  )
}
