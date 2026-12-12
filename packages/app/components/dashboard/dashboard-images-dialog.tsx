import {
  DASHBOARD_IMAGE_COLUMNS,
  DASHBOARD_IMAGE_DROP_HINT,
  DASHBOARD_IMAGE_DROP_TITLE,
  DASHBOARD_IMAGE_REMOVE,
  DASHBOARD_IMAGE_REMOVE_ACTION,
  DASHBOARD_IMAGE_REMOVE_DESCRIPTION,
  DASHBOARD_IMAGE_REMOVE_FAILED,
  DASHBOARD_IMAGE_REMOVE_TITLE,
  DASHBOARD_IMAGE_REMOVE_UPLOAD_DESCRIPTION,
  DASHBOARD_IMAGE_REMOVED_DESCRIPTION,
  DASHBOARD_IMAGE_REMOVED_TITLE,
  DASHBOARD_IMAGE_REMOVED_UPLOAD_DESCRIPTION,
  DASHBOARD_IMAGE_RETRIED_DESCRIPTION,
  DASHBOARD_IMAGE_RETRIED_TITLE,
  DASHBOARD_IMAGE_RETRY_FAILED,
  DASHBOARD_IMAGE_UNKNOWN,
  DASHBOARD_IMAGE_UPLOAD,
  DASHBOARD_IMAGE_UPLOAD_INPUT,
  DASHBOARD_IMAGE_USE,
  DASHBOARD_IMAGES_CLOSE,
  DASHBOARD_IMAGES_DESCRIPTION,
  DASHBOARD_IMAGES_EMPTY,
  DASHBOARD_IMAGES_NO_MATCH,
  DASHBOARD_IMAGES_NOUN,
  DASHBOARD_IMAGES_SEARCH,
  DASHBOARD_IMAGES_SEARCH_PLACEHOLDER,
  DASHBOARD_IMAGES_TITLE,
  dashboardImageActions,
  dashboardUploadActions,
} from '@/constants/dashboard-images'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type {
  DashboardImageItem,
  DashboardImagesDialogProps,
} from '@/types/interfaces/dashboard-images'
import {
  DASHBOARD_HOSTED_KINDS,
  DASHBOARD_IMAGE_ORIGINS,
  DASHBOARD_IMAGE_STATUSES,
} from '@repo/api/constants/dashboard-images'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowClockwise, CursorClick, Trash, UploadSimple } from '@phosphor-icons/react'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DASHBOARD_LIVE_MS, DASHBOARD_RETRY_LABEL } from '@/constants/dashboard-live'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboardImageUpload } from '@/hooks/use-dashboard-image-upload'
import { useDashboardDialogList } from '@/hooks/use-dashboard-dialog-list'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { SearchField } from '@repo/ui/components/search-field'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { imageItemOf } from '@/lib/dashboard-images'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardImagesDialog({ open, onOpenChange, onPick }: DashboardImagesDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const rows = useDashboardDialogList()
  const [removing, setRemoving] = useState<DashboardImageItem | null>(null)
  const list = useQuery(
    api.images.list.queryOptions(
      { q: rows.search, kind: DASHBOARD_HOSTED_KINDS.IMAGE, ...rows.window },
      {
        enabled: open,
        placeholderData: keepPreviousData,
        refetchInterval: (query) =>
          query.state.data?.data.some((image) => image.status === DASHBOARD_IMAGE_STATUSES.PENDING)
            ? DASHBOARD_LIVE_MS.FAST
            : DASHBOARD_LIVE_MS.SLOW,
      },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.images.pathFilter())
  const upload = useDashboardImageUpload({ scope: '', announce: true })
  const retry = useMutation(
    api.images.add.mutationOptions({
      onSuccess: (image) => {
        void refresh()
        if (image.status === DASHBOARD_IMAGE_STATUSES.READY) {
          toast.success(DASHBOARD_IMAGE_RETRIED_TITLE(), {
            description: DASHBOARD_IMAGE_RETRIED_DESCRIPTION(),
          })
          return
        }
        toast.error(DASHBOARD_IMAGE_RETRY_FAILED(), {
          description: image.reason ?? DASHBOARD_IMAGE_UNKNOWN(),
        })
      },
      onError: dashboardFailed(DASHBOARD_IMAGE_RETRY_FAILED()),
    }),
  )
  const remove = useMutation(
    api.images.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(DASHBOARD_IMAGE_REMOVED_TITLE(), {
          description:
            removing?.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD
              ? DASHBOARD_IMAGE_REMOVED_UPLOAD_DESCRIPTION()
              : DASHBOARD_IMAGE_REMOVED_DESCRIPTION(),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(DASHBOARD_IMAGE_REMOVE_FAILED()),
    }),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_IMAGES_TITLE()}
        className="sm:max-w-2xl"
        frameActions={
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              {DASHBOARD_IMAGES_CLOSE()}
            </Button>
          </DialogClose>
        }
      >
        <FileDropZone
          onFiles={(files) => void upload.take(files)}
          disabled={upload.busy}
          title={DASHBOARD_IMAGE_DROP_TITLE()}
          hint={DASHBOARD_IMAGE_DROP_HINT()}
        >
          <DialogHeader>
            <DialogTitle>{DASHBOARD_IMAGES_TITLE()}</DialogTitle>
            <DialogDescription>{DASHBOARD_IMAGES_DESCRIPTION()}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="flex items-center gap-2">
              <SearchField
                value={rows.query}
                onChange={rows.setQuery}
                aria-label={DASHBOARD_IMAGES_SEARCH()}
                placeholder={DASHBOARD_IMAGES_SEARCH_PLACEHOLDER()}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                isLoading={upload.busy}
                onClick={upload.choose}
              >
                <UploadSimple />
                {DASHBOARD_IMAGE_UPLOAD()}
              </Button>
              <ImagePicker
                inputRef={upload.fileRef}
                accept={upload.accept}
                onFiles={upload.take}
                label={DASHBOARD_IMAGE_UPLOAD_INPUT()}
              />
            </div>
            <DataTable
              items={list.data?.data.map(imageItemOf)}
              columns={[
                ...DASHBOARD_IMAGE_COLUMNS(),
                dashboardActionsColumn<DashboardImageItem>((row) => (
                  <DashboardRowMenu
                    label={
                      row.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD
                        ? dashboardUploadActions(row.host)
                        : dashboardImageActions(row.host)
                    }
                    actions={[
                      ...(onPick && row.status === DASHBOARD_IMAGE_STATUSES.READY
                        ? [
                            {
                              id: 'use',
                              label: DASHBOARD_IMAGE_USE(),
                              icon: CursorClick,
                              onSelect: () => {
                                onPick(row.address)
                                onOpenChange(false)
                              },
                            },
                          ]
                        : []),
                      ...(row.status === DASHBOARD_IMAGE_STATUSES.FAILED
                        ? [
                            {
                              id: 'retry',
                              label: DASHBOARD_RETRY_LABEL(),
                              icon: ArrowClockwise,
                              onSelect: () => retry.mutate({ url: row.source }),
                            },
                          ]
                        : []),
                      {
                        id: 'remove',
                        label: DASHBOARD_IMAGE_REMOVE(),
                        icon: Trash,
                        destructive: true,
                        onSelect: () => setRemoving(row),
                      },
                    ]}
                  />
                )),
              ]}
              itemKey={(row) => row.id}
              isLoading={list.isPending}
              isError={list.isError}
              onRetry={() => void list.refetch()}
              empty={rows.search ? DASHBOARD_IMAGES_NO_MATCH() : DASHBOARD_IMAGES_EMPTY()}
            />
            <DashboardPager
              list={rows}
              total={list.data?.total}
              failed={list.isError}
              noun={DASHBOARD_IMAGES_NOUN()}
            />
          </div>
        </FileDropZone>
        <DashboardRemoveDialog
          open={removing !== null}
          onOpenChange={(next) => {
            if (!next) setRemoving(null)
          }}
          title={DASHBOARD_IMAGE_REMOVE_TITLE()}
          description={
            removing?.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD
              ? DASHBOARD_IMAGE_REMOVE_UPLOAD_DESCRIPTION()
              : DASHBOARD_IMAGE_REMOVE_DESCRIPTION()
          }
          actionLabel={DASHBOARD_IMAGE_REMOVE_ACTION()}
          busy={remove.isPending}
          onConfirm={() => {
            if (removing) remove.mutate({ id: removing.id })
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
