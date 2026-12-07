import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import {
  DASHBOARD_PROFILE_ANIMATIONS_HINT,
  DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT,
  DASHBOARD_PROFILE_DESCRIPTION,
  DASHBOARD_PROFILE_KEYSTROKES_HINT,
  DASHBOARD_PROFILE_SAVED,
  DASHBOARD_PROFILE_THEME_HINT,
  DASHBOARD_PROFILE_TITLE,
} from '@/constants/dashboard-profile'
import { DashboardProfilePassword } from '@/components/dashboard/dashboard-profile-password'
import { DashboardProfileTwoFactor } from '@/components/dashboard/dashboard-profile-two-factor'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { CopyButton } from '@repo/ui/components/copy-button'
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
  const viewer = useDashboardWorkspace().data?.viewer
  const { theme, switchTo } = useThemeTransition()
  const animations = useStoredAnimations()
  const keyHints = useKeyHints()
  const themes = THEME_SWITCH_ITEMS()
  const chosen = themes.find((item) => item.value === theme) ?? themes[0]

  return (
    <ShellPage title={DASHBOARD_PROFILE_TITLE} description={DASHBOARD_PROFILE_DESCRIPTION}>
      <SettingsSection title="Account">
        <SettingsRow label="Name" value={viewer?.name ?? DASHBOARD_LOADING_TITLE} />
        <SettingsRow
          label="Email"
          value={viewer?.email ?? DASHBOARD_LOADING_TITLE}
          action={viewer ? <CopyButton value={viewer.email} label="Copy your email" /> : undefined}
        />
      </SettingsSection>
      <DashboardProfileTwoFactor />
      <DashboardProfilePassword />
      <SettingsSection title="Customization" description={DASHBOARD_PROFILE_SAVED} className="mb-0">
        <SettingsRow
          label="Theme"
          hint={DASHBOARD_PROFILE_THEME_HINT}
          action={
            chosen ? (
              <SegmentedToggle
                aria-label="Theme"
                items={themes}
                value={chosen.value}
                onValueChange={(next) => switchTo(next)}
              />
            ) : undefined
          }
        />
        <SettingsRow
          label="Animations"
          hint={
            animations.systemStill
              ? DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT
              : DASHBOARD_PROFILE_ANIMATIONS_HINT
          }
          action={
            <Switch
              aria-label="Animations"
              checked={animations.on && !animations.systemStill}
              disabled={animations.systemStill}
              onCheckedChange={animations.setOn}
            />
          }
        />
        <SettingsRow
          label="Keystrokes"
          hint={DASHBOARD_PROFILE_KEYSTROKES_HINT}
          action={
            <Switch
              aria-label="Keystrokes"
              checked={keyHints.shown}
              onCheckedChange={keyHints.setShown}
            />
          }
        />
      </SettingsSection>
    </ShellPage>
  )
}
