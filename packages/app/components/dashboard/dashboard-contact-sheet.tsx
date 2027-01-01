import {
  DASHBOARD_PROPERTY_HINTS,
  DASHBOARD_PROPERTY_SET_FIELDS,
  dashboardAudienceOptions,
  dashboardPersonFacts,
  dashboardUnsubscribeReasonLine,
  propertyValueOf,
} from '@/constants/dashboard-people'
import {
  BellRinging,
  BellSlash,
  Plus,
  SlidersHorizontal,
  Trash,
  UsersThree,
  Warning,
  X,
} from '@phosphor-icons/react'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@repo/ui/components/sheet'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import type { DashboardContactSheetProps } from '@/types/interfaces/dashboard-people'
import { DASHBOARD_PEOPLE_AUDIENCES_LIMIT } from '@/constants/dashboard-list-windows'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_TOPIC_CHOICES } from '@repo/api/constants/dashboard-people'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_CONTACT_LOOKS } from '@/constants/dashboard-people-lists'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import { PropertyList } from '@repo/ui/components/property-list'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { Skeleton } from '@repo/ui/components/skeleton'
import { m } from '@repo/messages/paraglide/messages'
import { Switch } from '@repo/ui/components/switch'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardContactSheet({ contactId, onClose }: DashboardContactSheetProps) {
  const propertySetFields = useMemo(() => DASHBOARD_PROPERTY_SET_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [removing, setRemoving] = useState(false)
  const [setting, setSetting] = useState(false)
  const contact = useQuery(
    api.contacts.get.queryOptions({ id: contactId ?? '' }, { enabled: contactId !== null }),
  )
  const audiences = useQuery(
    api.audiences.list.queryOptions(
      { limit: DASHBOARD_PEOPLE_AUDIENCES_LIMIT },
      { enabled: contactId !== null },
    ),
  )
  const topics = useQuery(
    api.topics.list.queryOptions(
      { limit: DASHBOARD_PEOPLE_AUDIENCES_LIMIT },
      { enabled: contactId !== null },
    ),
  )
  const definitions = useQuery(
    api.contactProperties.list.queryOptions(
      { limit: DASHBOARD_PEOPLE_AUDIENCES_LIMIT },
      { enabled: contactId !== null },
    ),
  )
  const refresh = () => {
    void queryClient.invalidateQueries(api.contacts.pathFilter())
    void queryClient.invalidateQueries(api.audiences.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }
  const join = useMutation(
    api.audiences.join.mutationOptions({
      onSuccess: (saved) => {
        refresh()
        toast.success(m['dashboard.contactSheet.addedToAudience'](), {
          description: m['dashboard.contactSheet.isInNow']({
            email: saved.email,
            length: saved.audienceIds.length,
          }),
        })
      },
      onError: dashboardFailed(m['dashboard.contactSheet.notAddedToAudience']()),
    }),
  )
  const leave = useMutation(
    api.audiences.leave.mutationOptions({
      onSuccess: (saved) => {
        refresh()
        toast.success(m['dashboard.contactSheet.removedFromAudience'](), {
          description: m['dashboard.contactSheet.staysAContact']({ email: saved.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.contactSheet.notRemovedFromAudience']()),
    }),
  )
  const update = useMutation(
    api.contacts.update.mutationOptions({
      onSuccess: (saved) => {
        refresh()
        const subscribed = saved.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
        toast.success(
          subscribed
            ? m['dashboard.contactSheet.contactSubscribed']()
            : m['dashboard.contactSheet.contactUnsubscribed'](),
          {
            description: subscribed
              ? m['dashboard.contactSheet.getsBroadcastsAgain']({ email: saved.email })
              : m['dashboard.contactSheet.getsNoMoreBroadcasts']({ email: saved.email }),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.contactSheet.contactNotChanged']()),
    }),
  )
  const change = useMutation(
    api.contacts.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.contacts.get.queryKey({ id: next.id }), next)
        refresh()
        toast.success(m['dashboard.contactSheet.contactUpdated'](), {
          description: m['dashboard.contactSheet.itHoldsInEvery'](),
        })
      },
      onError: dashboardFailed(m['dashboard.contactSheet.contactNotChanged2']()),
    }),
  )
  const remove = useMutation(
    api.contacts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        setRemoving(false)
        onClose()
        toast.success(m['dashboard.contactSheet.contactDeleted'](), {
          description: m['dashboard.contactSheet.theyAreGoneFrom'](),
        })
      },
      onError: dashboardFailed(m['dashboard.contactSheet.contactNotDeleted']()),
    }),
  )
  const data = contactId === null ? undefined : contact.data
  const known = audiences.data?.data ?? []
  const joined = known.filter((audience) => data?.audienceIds.includes(audience.id))
  const open = known.filter((audience) => !data?.audienceIds.includes(audience.id))
  const subscribed = data?.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
  const properties = Object.entries(data?.properties ?? {})
  const choices = topics.data?.data ?? []

  return (
    <Sheet
      open={contactId !== null}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[560px]">
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b pr-2 pl-4">
          <SheetTitle className="min-w-0 truncate text-sm font-semibold">
            {data?.email ?? m['dashboard.contactSheet.contact']()}
          </SheetTitle>
          <SheetClose asChild>
            <EscapeCloseButton />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          {m['dashboard.contactSheet.oneContactWithTheir']()}
        </SheetDescription>
        <ScrollFade className="flex flex-1 flex-col gap-6 p-4">
          {contact.isError && !data ? (
            <Notice tone="bad" icon={Warning}>
              {m['dashboard.contactSheet.thisContactCouldNot']()}
            </Notice>
          ) : null}
          {contactId !== null && contact.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {data ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={DASHBOARD_CONTACT_LOOKS()[data.status].badge}>
                  {DASHBOARD_CONTACT_LOOKS()[data.status].label}
                </Badge>
                {data.unsubscribeReason ? (
                  <span className="text-muted-foreground text-support min-w-0 truncate">
                    {dashboardUnsubscribeReasonLine(data.unsubscribeReason)}
                  </span>
                ) : null}
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto"
                  disabled={update.isPending}
                  onClick={() =>
                    update.mutate({
                      id: data.id,
                      status: subscribed
                        ? DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
                        : DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
                    })
                  }
                >
                  {subscribed ? <BellSlash /> : <BellRinging />}
                  {subscribed
                    ? m['dashboard.contactSheet.unsubscribe']()
                    : m['dashboard.contactSheet.subscribeAgain']()}
                </Button>
                <Button
                  size="sm"
                  variant="destructiveOutline"
                  disabled={remove.isPending}
                  onClick={() => setRemoving(true)}
                >
                  <Trash />
                  {m['dashboard.contactSheet.delete']()}
                </Button>
              </div>
              <PropertyList items={dashboardPersonFacts(data)} columns={2} />
              <section>
                <SectionHeading title={m['dashboard.contactSheet.audiences']()} />
                {joined.length === 0 ? (
                  <EmptySlot
                    framed
                    size={EMPTY_SLOT_SIZES.COMPACT}
                    icon={UsersThree}
                    title={m['dashboard.contactSheet.inNoAudienceYet']()}
                    description={m['dashboard.contactSheet.theAudiencesTheyJoin']()}
                  />
                ) : (
                  <ul className="grid gap-1.5">
                    {joined.map((audience) => (
                      <li
                        key={audience.id}
                        className="bg-card flex items-center justify-between gap-2 rounded-lg border py-1.5 pr-1.5 pl-3"
                      >
                        <span className="text-support min-w-0 truncate">{audience.name}</span>
                        <Button
                          size="iconCompact"
                          variant="ghost"
                          aria-label={m['dashboard.contactSheet.removeFrom']({
                            name: audience.name,
                          })}
                          disabled={leave.isPending}
                          onClick={() => leave.mutate({ id: audience.id, contact: data.id })}
                        >
                          <X />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                {open.length > 0 ? (
                  <div className="mt-3">
                    <DashboardFilterSelect
                      label={m['dashboard.contactSheet.addToAudience']()}
                      value={DASHBOARD_FIELD_NONE}
                      onValueChange={(audienceId) => {
                        if (audienceId !== DASHBOARD_FIELD_NONE) {
                          join.mutate({ id: audienceId, contact: data.id })
                        }
                      }}
                      options={[
                        {
                          value: DASHBOARD_FIELD_NONE,
                          label: m['dashboard.contactSheet.addToAudience2'](),
                          description: '',
                        },
                        ...dashboardAudienceOptions(open),
                      ]}
                    />
                  </div>
                ) : null}
              </section>
              {choices.length > 0 ? (
                <section>
                  <SectionHeading title={m['dashboard.contactSheet.topics']()} />
                  <ul className="grid gap-1.5">
                    {choices.map((topic) => {
                      const wanted = change.isPending
                        ? change.variables.topics?.[topic.id]
                        : undefined
                      const on =
                        (wanted ?? data.topics[topic.id] ?? topic.defaultSubscription) ===
                        DASHBOARD_TOPIC_CHOICES.OPT_IN
                      return (
                        <li
                          key={topic.id}
                          className="bg-card flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                        >
                          <span className="text-support min-w-0 truncate">{topic.name}</span>
                          <Switch
                            aria-label={m['dashboard.contactSheet.gets']({ name: topic.name })}
                            checked={on}
                            disabled={change.isPending}
                            onCheckedChange={(next) =>
                              change.mutate({
                                id: data.id,
                                topics: {
                                  [topic.id]: next
                                    ? DASHBOARD_TOPIC_CHOICES.OPT_IN
                                    : DASHBOARD_TOPIC_CHOICES.OPT_OUT,
                                },
                              })
                            }
                          />
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ) : null}
              <section>
                <SectionHeading
                  title={m['dashboard.contactSheet.properties']()}
                  action={
                    <Button size="sm" variant="outline" onClick={() => setSetting(true)}>
                      <Plus />
                      {m['dashboard.contactSheet.setProperty']()}
                    </Button>
                  }
                />
                {properties.length === 0 ? (
                  <EmptySlot
                    framed
                    size={EMPTY_SLOT_SIZES.COMPACT}
                    icon={SlidersHorizontal}
                    title={m['dashboard.contactSheet.noPropertiesYet']()}
                    description={m['dashboard.contactSheet.setOneToUse']()}
                  />
                ) : (
                  <ul className="grid gap-1.5">
                    {properties.map(([name, value]) => (
                      <li
                        key={name}
                        className="bg-card flex items-center justify-between gap-2 rounded-lg border py-1.5 pr-1.5 pl-3"
                      >
                        <span className="text-support min-w-0 truncate">
                          <span className="text-muted-foreground">{name}</span> {String(value)}
                        </span>
                        <Button
                          size="iconCompact"
                          variant="ghost"
                          aria-label={m['dashboard.contactSheet.remove']({ name })}
                          disabled={change.isPending}
                          onClick={() =>
                            change.mutate({ id: data.id, properties: { [name]: null } })
                          }
                        >
                          <X />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : null}
        </ScrollFade>
      </SheetContent>
      <DashboardCreateDialog
        open={setting}
        onOpenChange={setSetting}
        title={m['dashboard.contactSheet.setProperty2']()}
        description={m['dashboard.contactSheet.aValueThisContact']()}
        fields={propertySetFields}
        submitLabel={m['dashboard.contactSheet.setProperty3']()}
        onCreate={(values) => {
          if (!data) return undefined
          const key = values.key ?? ''
          const known = definitions.data?.data.find((definition) => definition.key === key)
          const value = propertyValueOf(known?.type, values.value ?? '')
          if (value === undefined && known) {
            toast.error(m['dashboard.contactSheet.propertyNotSet'](), {
              description: DASHBOARD_PROPERTY_HINTS[known.type]?.(),
            })
            return Promise.reject(new Error(DASHBOARD_PROPERTY_HINTS[known.type]?.()))
          }
          return change.mutateAsync({ id: data.id, properties: { [key]: value ?? '' } })
        }}
      />
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={m['dashboard.contactSheet.delete2']({
          value: data?.email ?? m['dashboard.contactSheet.thisContact'](),
        })}
        description={m['dashboard.contactSheet.theyLeaveTheWorkspace']()}
        actionLabel={m['dashboard.contactSheet.deleteContact']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (data) remove.mutate({ id: data.id })
        }}
      />
    </Sheet>
  )
}
