import type {
  apiKeyView,
  byId,
  domainView,
  memberView,
  workspaceView,
} from '#api/lib/dashboard/schemas'
import type {
  apiKeyCreateInput,
  apiKeyEnrollInput,
  apiKeyListInput,
} from '#api/lib/dashboard/api-keys'
import type { domainCreateInput, domainListInput } from '#api/lib/dashboard/domains'
import type { memberInviteInput, memberListInput } from '#api/lib/dashboard/members'
import type { workspaceUpdateInput } from '#api/lib/dashboard/workspace'
import type { z } from 'zod'

export type DashboardIdInput = z.output<typeof byId>

export type DashboardDomainView = z.input<typeof domainView>

export type DashboardDomainListInput = z.output<typeof domainListInput>

export type DashboardDomainCreateInput = z.output<typeof domainCreateInput>

export type DashboardApiKeyView = z.input<typeof apiKeyView>

export type DashboardApiKeyListInput = z.output<typeof apiKeyListInput>

export type DashboardApiKeyCreateInput = z.output<typeof apiKeyCreateInput>

export type DashboardApiKeyEnrollInput = z.output<typeof apiKeyEnrollInput>

export type DashboardMemberView = z.input<typeof memberView>

export type DashboardMemberListInput = z.output<typeof memberListInput>

export type DashboardMemberInviteInput = z.output<typeof memberInviteInput>

export type DashboardWorkspaceView = z.input<typeof workspaceView>

export type DashboardWorkspaceUpdateInput = z.output<typeof workspaceUpdateInput>
