import {
  SITE_STEP_CELL_CLASS,
  SITE_STEP_CELL_LINE_CLASS,
  SITE_STEP_CELL_NUMBER_CLASS,
  SITE_STEP_CELL_NUMBER_PAD,
  SITE_STEP_CELL_NUMBER_WIDTH,
  SITE_STEP_CELL_TITLE_CLASS,
  SITE_STEP_CELLS_CLASS,
  SITE_STEP_CELLS_COLUMNS,
} from '@/constants/site'
import type { SiteStepCellsProps } from '@/types/interfaces/site'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteStepCells({ steps, className }: SiteStepCellsProps) {
  return (
    <ol className={cn(SITE_STEP_CELLS_CLASS, SITE_STEP_CELLS_COLUMNS[steps.length], className)}>
      {steps.map((step, index) => (
        <li key={step.id} className={cn(TONE_TILE_GROUP_CLASS, SITE_STEP_CELL_CLASS)}>
          <div className="flex items-center justify-between gap-3">
            <ToneTile icon={step.icon} lively className="size-8" />
            <span aria-hidden className={SITE_STEP_CELL_NUMBER_CLASS}>
              {String(index + 1).padStart(SITE_STEP_CELL_NUMBER_WIDTH, SITE_STEP_CELL_NUMBER_PAD)}
            </span>
          </div>
          <p className={SITE_STEP_CELL_TITLE_CLASS}>{step.title()}</p>
          <p className={SITE_STEP_CELL_LINE_CLASS}>{step.line()}</p>
        </li>
      ))}
    </ol>
  )
}
