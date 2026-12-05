import { DASHBOARD_DESIGN_IMAGE_THUMB_CLASS, designImageUse } from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS } from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignImageThumbsProps } from '@/types/interfaces/dashboard-images'
import { Hint } from '@repo/ui/components/hint'

export function DashboardDesignImageThumbs({
  label,
  items,
  current,
  onPick,
}: DashboardDesignImageThumbsProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>{label}</p>
      <ul aria-label={label} className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item.value}>
            <Hint label={item.name}>
              <button
                type="button"
                aria-label={designImageUse(item.name)}
                aria-pressed={item.value === current}
                onClick={() => onPick(item.value)}
                className={DASHBOARD_DESIGN_IMAGE_THUMB_CLASS}
              >
                <img src={item.shown} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </Hint>
          </li>
        ))}
      </ul>
    </div>
  )
}
