import {
  DASHBOARD_PROFILE_ANIMATIONS_HINT,
  DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT,
  DASHBOARD_PROFILE_DESCRIPTION,
  DASHBOARD_PROFILE_KEYSTROKES_HINT,
  DASHBOARD_PROFILE_SAVED,
  DASHBOARD_PROFILE_THEME_HINT,
  DASHBOARD_PROFILE_TITLE,
} from '@/constants/dashboard-profile'
import { DashboardProfileAccount } from '@/components/dashboard/dashboard-profile-account'
import { DashboardProfileDelete } from '@/components/dashboard/dashboard-profile-delete'
import { DashboardProfileLetters } from '@/components/dashboard/dashboard-profile-letters'
import { DashboardProfilePassword } from '@/components/dashboard/dashboard-profile-password'
import { DashboardProfileSessions } from '@/components/dashboard/dashboard-profile-sessions'
import { DashboardProfileTwoFactor } from '@/components/dashboard/dashboard-profile-two-factor'
import { m } from '@repo/messages/paraglide/messages'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Switch } from '@repo/ui/components/switch'
import { THEME_SWITCH_ITEMS } from '@repo/ui/constants/theme-switch'
import { useKeyHints } from '@repo/ui/hooks/use-key-hints'
import { useStoredAnimations } from '@repo/ui/hooks/use-stored-animations'
import { useThemeTransition } from '@repo/ui/hooks/use-theme-transition'

export function DashboardProfile() {
  const { theme, switchTo } = useThemeTransition()
  const animations = useStoredAnimations()
  const keyHints = useKeyHints()
  const themes = THEME_SWITCH_ITEMS()
  const chosen = themes.find((item) => item.value === theme) ?? themes[0]

  return (
    <ShellPage title={DASHBOARD_PROFILE_TITLE()} description={DASHBOARD_PROFILE_DESCRIPTION()}>
      <DashboardProfileAccount />
      <DashboardProfileTwoFactor />
      <DashboardProfilePassword />
      <DashboardProfileSessions />
      <DashboardProfileLetters />
      <SettingsSection
        title={m['dashboard.profile.customization']()}
        description={DASHBOARD_PROFILE_SAVED()}
      >
        <SettingsRow
          label={m['dashboard.profile.theme']()}
          hint={DASHBOARD_PROFILE_THEME_HINT()}
          action={
            chosen ? (
              <SegmentedToggle
                aria-label={m['dashboard.profile.theme2']()}
                items={themes}
                value={chosen.value}
                onValueChange={(next) => switchTo(next)}
              />
            ) : undefined
          }
        />
        <SettingsRow
          label={m['dashboard.profile.animations']()}
          hint={
            animations.systemStill
              ? DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT()
              : DASHBOARD_PROFILE_ANIMATIONS_HINT()
          }
          action={
            <Switch
              aria-label={m['dashboard.profile.animations2']()}
              checked={animations.on && !animations.systemStill}
              disabled={animations.systemStill}
              onCheckedChange={animations.setOn}
            />
          }
        />
        <SettingsRow
          label={m['dashboard.profile.keystrokes']()}
          hint={DASHBOARD_PROFILE_KEYSTROKES_HINT()}
          action={
            <Switch
              aria-label={m['dashboard.profile.keystrokes2']()}
              checked={keyHints.shown}
              onCheckedChange={keyHints.setShown}
            />
          }
        />
      </SettingsSection>
      <DashboardProfileDelete />
    </ShellPage>
  )
}
