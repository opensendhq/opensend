import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import {
  SITE_SECURITY_RULE_HEAD,
  SITE_SECURITY_RULES,
  siteSecurityRuleRows,
} from '@/constants/site-security'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { cn } from '@repo/ui/lib/utils'

export function SiteSecurityRules() {
  return (
    <ResponsiveTable
      flush
      label={m['site.security.rulesTable']()}
      head={SITE_SECURITY_RULE_HEAD()}
      rows={siteSecurityRuleRows()}
      cell={(value, column, row) => {
        if (column === 0) return value
        if (column === 1) {
          return (
            <code className={cn(HOMEPAGE_CODE_CHIP_CLASS, 'max-md:break-all md:whitespace-nowrap')}>
              {value}
            </code>
          )
        }
        const to = SITE_SECURITY_RULES[row]?.to
        return to ? <MoreLink to={to}>{value}</MoreLink> : null
      }}
    />
  )
}
