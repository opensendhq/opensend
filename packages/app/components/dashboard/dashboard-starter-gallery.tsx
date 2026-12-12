import { DashboardCreateFieldRow } from '@/components/dashboard/dashboard-create-field'
import { DashboardStarterBrowser } from '@/components/dashboard/dashboard-starter-browser'
import { DashboardStarterStyleChoice } from '@/components/dashboard/dashboard-starter-style-choice'
import {
  DASHBOARD_STARTER_BODY_CLASS,
  DASHBOARD_STARTER_CANCEL,
  DASHBOARD_STARTER_DIALOG_CLASS,
  DASHBOARD_STARTER_FIELDS_CLASS,
  DASHBOARD_STARTER_FOOT_CLASS,
  DASHBOARD_STARTER_HINTS,
  DASHBOARD_STARTER_HINTS_CLASS,
  DASHBOARD_STARTER_NAME_LABEL,
} from '@/constants/dashboard-starters'
import { useDashboardStarterGallery } from '@/hooks/use-dashboard-starter-gallery'
import type { DashboardStarterGalleryProps } from '@/types/interfaces/dashboard-starters'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Input } from '@repo/ui/components/input'
import { KeyHints } from '@repo/ui/components/key-hints'
import { Label } from '@repo/ui/components/label'
import { useId, useMemo } from 'react'

export function DashboardStarterGallery({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  namePlaceholder,
  fields,
  onCreate,
}: DashboardStarterGalleryProps) {
  const starterHints = useMemo(() => DASHBOARD_STARTER_HINTS(), [])
  const nameId = useId()
  const gallery = useDashboardStarterGallery({ open, onOpenChange, onCreate, fields })
  const { starter, style } = gallery

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={DASHBOARD_STARTER_DIALOG_CLASS}
        frameTitle={title}
        onFormSubmit={() => void gallery.create()}
        frameActions={
          <>
            <div className={DASHBOARD_STARTER_FOOT_CLASS}>
              <KeyHints hints={starterHints} className={DASHBOARD_STARTER_HINTS_CLASS} />
              {starter && style && starter.styles.length > 1 ? (
                <DashboardStarterStyleChoice
                  starter={starter}
                  value={style}
                  disabled={gallery.busy}
                  onValueChange={gallery.restyle}
                />
              ) : null}
            </div>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_STARTER_CANCEL()}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              defaultAction
              disabled={!gallery.canCreate}
              isLoading={gallery.busy}
            >
              {submitLabel}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className={DASHBOARD_STARTER_BODY_CLASS}>
          <div className={DASHBOARD_STARTER_FIELDS_CLASS}>
            <div className="grid gap-2">
              <Label htmlFor={nameId}>{DASHBOARD_STARTER_NAME_LABEL()}</Label>
              <Input
                id={nameId}
                value={gallery.name}
                onChange={(event) => gallery.rename(event.target.value)}
                placeholder={namePlaceholder}
                aria-required
              />
            </div>
            {gallery.fields.map((field) => (
              <DashboardCreateFieldRow
                key={field.id}
                field={field}
                inputId={`${nameId}-${field.id}`}
                value={gallery.valueOf(field)}
                files={[]}
                onChange={(value) => gallery.change(field, value)}
                onFiles={() => undefined}
              />
            ))}
          </div>
          <DashboardStarterBrowser gallery={gallery} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
