import type { SiteTransactionalSubjectProps } from '@/types/interfaces/site-transactional'

export function SiteTransactionalSubject({ subject, to }: SiteTransactionalSubjectProps) {
  return (
    <span className="grid min-w-0">
      <span className="truncate">{subject}</span>
      <span className="text-muted-foreground truncate text-xs font-normal">{to}</span>
    </span>
  )
}
