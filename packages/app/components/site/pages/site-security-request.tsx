import { SITE_SECURITY_BAR_CLASS } from '@/constants/site-security'
import type { SiteSecurityRequestProps } from '@/types/interfaces/site-security'
import { Badge } from '@repo/ui/components/badge'
import { MethodTag } from '@repo/ui/components/method-tag'

export function SiteSecurityRequest({
  method,
  path,
  status,
  tone,
  label,
  code,
}: SiteSecurityRequestProps) {
  return (
    <div className={SITE_SECURITY_BAR_CLASS}>
      {label ? <span className="text-foreground font-sans font-medium">{label}</span> : null}
      <MethodTag method={method} size="bar" />
      <span className="text-muted-foreground min-w-0 flex-1 truncate">{path}</span>
      <Badge variant={tone} className="font-mono">
        {status}
      </Badge>
      {code ? <span className="text-foreground">{code}</span> : null}
    </div>
  )
}
