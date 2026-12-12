import type {
  AdminUserBody,
  AdminUserProfile,
  AdminWorkspaceBody,
  AdminWorkspaceSettings,
} from '@repo/api/types/interfaces/admin-contract'

export const adminWorkspaceSettingsOf = (workspace: AdminWorkspaceBody): AdminWorkspaceSettings => ({
  name: workspace.name,
  billingEmail: workspace.billingEmail,
  replyTo: workspace.replyTo,
  requireTwoFactor: workspace.requireTwoFactor,
})

export const adminUserProfileOf = (user: AdminUserBody): AdminUserProfile => ({
  name: user.name,
  email: user.email,
})

export const adminEditKey = (settings: object): string => JSON.stringify(settings)

export const adminEditChanged = <Settings extends object>(before: Settings, draft: Settings): boolean =>
  adminEditKey(before) !== adminEditKey(draft)
