import type { EmailThumbBar, EmailThumbLayouts } from '#ui/types/interfaces/email-thumb'
import type { EmailThumbLayout } from '#ui/types/types/email-thumb'

export const EMAIL_THUMB_LAYOUTS: EmailThumbLayouts = {
  START: 'start',
  CENTER: 'center',
  SPLIT: 'split',
}

export const EMAIL_THUMB_BARS: Record<EmailThumbLayout, EmailThumbBar[]> = {
  [EMAIL_THUMB_LAYOUTS.START]: [
    { id: 'logo', className: 'col-span-2 size-5 rounded-md bg-black/80' },
    { id: 'heading', className: 'col-span-2 mt-4 h-2.5 w-3/5 rounded-full bg-black/30' },
    { id: 'line-1', className: 'col-span-2 mt-3 h-1.5 w-full rounded-full bg-black/10' },
    { id: 'line-2', className: 'col-span-2 mt-2 h-1.5 w-11/12 rounded-full bg-black/10' },
    { id: 'line-3', className: 'col-span-2 mt-2 h-1.5 w-2/3 rounded-full bg-black/10' },
    { id: 'button', className: 'col-span-2 mt-4 h-5 w-20 rounded-full bg-black/80' },
  ],
  [EMAIL_THUMB_LAYOUTS.CENTER]: [
    { id: 'logo', className: 'col-span-2 size-5 justify-self-center rounded-md bg-black/80' },
    {
      id: 'heading',
      className: 'col-span-2 mt-4 h-2.5 w-1/2 justify-self-center rounded-full bg-black/30',
    },
    {
      id: 'line-1',
      className: 'col-span-2 mt-3 h-1.5 w-4/5 justify-self-center rounded-full bg-black/10',
    },
    {
      id: 'line-2',
      className: 'col-span-2 mt-2 h-1.5 w-3/5 justify-self-center rounded-full bg-black/10',
    },
    {
      id: 'button',
      className: 'col-span-2 mt-4 h-5 w-24 justify-self-center rounded-full bg-black/80',
    },
  ],
  [EMAIL_THUMB_LAYOUTS.SPLIT]: [
    { id: 'logo', className: 'size-5 rounded-md bg-black/80' },
    { id: 'button', className: 'h-5 w-16 justify-self-end rounded-full bg-black/80' },
    { id: 'heading', className: 'col-span-2 mt-5 h-2.5 w-2/5 rounded-full bg-black/30' },
    { id: 'line-1', className: 'col-span-2 mt-3 h-1.5 w-full rounded-full bg-black/10' },
    { id: 'line-2', className: 'col-span-2 mt-2 h-1.5 w-full rounded-full bg-black/10' },
    { id: 'line-3', className: 'col-span-2 mt-2 h-1.5 w-1/2 rounded-full bg-black/10' },
  ],
}

export const EMAIL_THUMB_SHEET_CLASS: string =
  '@container shadow-overlay relative w-full self-stretch overflow-hidden rounded-t-lg bg-white'

export const EMAIL_THUMB_FRAME_CLASS: string =
  'pointer-events-none absolute left-0 top-0 w-[640px] max-w-none origin-top-left [scale:tan(atan2(100cqw,640px))]'
