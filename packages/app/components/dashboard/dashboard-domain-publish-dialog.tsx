import {
  DASHBOARD_DNS_CHOICE_DESCRIPTION,
  DASHBOARD_DNS_CHOICE_TITLE,
  DASHBOARD_DNS_FRAME,
  DASHBOARD_DNS_OURS,
  DASHBOARD_DNS_PICK_DESCRIPTION,
  DASHBOARD_DNS_PICK_LABEL,
  DASHBOARD_DNS_PICK_PLACEHOLDER,
  DASHBOARD_DNS_PICK_TITLE,
  DASHBOARD_DNS_PUBLISH,
  DASHBOARD_DNS_REPLACE,
  dashboardDnsChoiceLine,
} from '@/constants/dashboard-domain-copy'
import type { DashboardDomainPublishDialogProps } from '@/types/interfaces/dashboard-dns'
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
import { SearchSelect } from '@repo/ui/components/search-select'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'

export function DashboardDomainPublishDialog({
  open,
  onOpenChange,
  conflicts,
  candidates,
  connectionId,
  onConnection,
  busy,
  onConfirm,
}: DashboardDomainPublishDialogProps) {
  const choosing = conflicts.length === 0
  const ready = !busy && (candidates.length < 2 || Boolean(connectionId))
  const submit = () => {
    if (ready) onConfirm()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_DNS_FRAME()}
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {m['common.actions.cancel']()}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              defaultAction
              data-demo="dns-publish-confirm"
              variant={choosing ? 'default' : 'destructive'}
              disabled={!ready}
            >
              {choosing ? DASHBOARD_DNS_PUBLISH() : DASHBOARD_DNS_REPLACE()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{choosing ? DASHBOARD_DNS_PICK_TITLE() : DASHBOARD_DNS_CHOICE_TITLE()}</DialogTitle>
          <DialogDescription>
            {choosing ? DASHBOARD_DNS_PICK_DESCRIPTION() : DASHBOARD_DNS_CHOICE_DESCRIPTION()}
          </DialogDescription>
        </DialogHeader>
        {candidates.length > 1 ? (
          <SearchSelect
            value={connectionId}
            options={candidates.map((candidate) => ({
              value: candidate.connectionId,
              label: candidate.account ?? candidate.connectionId,
              description: candidate.zoneName,
            }))}
            onChange={onConnection}
            placeholder={DASHBOARD_DNS_PICK_PLACEHOLDER()}
            ariaLabel={DASHBOARD_DNS_PICK_LABEL()}
          />
        ) : null}
        {conflicts.length > 0 ? (
          <div>
            {conflicts.map((conflict) => (
              <SettingsRow
                key={`${conflict.name}:${conflict.type ?? ''}`}
                label={conflict.name}
                hint={
                  <>
                    <span className="block">{dashboardDnsChoiceLine(conflict.type, conflict.found)}</span>
                    {conflict.value ? (
                      <span className="block">
                        {DASHBOARD_DNS_OURS()} {conflict.value}
                      </span>
                    ) : null}
                  </>
                }
              />
            ))}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
