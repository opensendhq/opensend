import type { SettingsSectionProps } from '#ui/types/interfaces/settings'
import { SETTINGS_CARD_CLASS } from '#ui/constants/settings'
import { SectionHeading } from '#ui/components/section-heading'
import { cn } from '#ui/lib/utils'

export function SettingsSection({
  title,
  description,
  docs,
  children,
  className,
  action,
  footer,
}: SettingsSectionProps) {
  return (
    <section className={cn('mb-8', className)}>
      {title && (
        <SectionHeading title={title} description={description} docs={docs} action={action} />
      )}
      <div className={SETTINGS_CARD_CLASS}>{children}</div>
      {footer && <div className="mt-2">{footer}</div>}
    </section>
  )
}
