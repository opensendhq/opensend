import type { DashboardRecordValueProps } from '@/types/interfaces/dashboard'
import { CopyButton } from '@repo/ui/components/copy-button'

export function DashboardRecordValue({ value, reveal = true }: DashboardRecordValueProps) {
  return (
    <span className="flex min-w-0 items-center gap-1">
      <span className="min-w-0 truncate">{value}</span>
      <CopyButton value={value} reveal={reveal} />
    </span>
  )
}
