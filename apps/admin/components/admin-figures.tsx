import type { AdminFiguresProps } from '@/types/interfaces/admin-data'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'

export function AdminFigures({ figures, loading, className }: AdminFiguresProps) {
  return (
    <div className={className}>
      {figures.map((figure) => (
        <StatTile
          key={figure.id}
          label={figure.label}
          value={figure.value}
          detail={loading ? undefined : figure.detail || undefined}
          loading={loading}
        />
      ))}
    </div>
  )
}
