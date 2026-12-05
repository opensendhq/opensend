import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import type { SiteSecurityScopeNameProps } from '@/types/interfaces/site-security'

export function SiteSecurityScopeName({ scope }: SiteSecurityScopeNameProps) {
  return (
    <span className="grid justify-items-start gap-1.5 whitespace-normal">
      <code className={HOMEPAGE_CODE_CHIP_CLASS}>{scope.id}</code>
      <span className="text-muted-foreground @3xl:block hidden text-[13px] font-normal leading-5">
        {scope.description}
      </span>
    </span>
  )
}
