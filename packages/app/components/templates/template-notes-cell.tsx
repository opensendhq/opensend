import { TEMPLATE_NOTES_CELL_CLASS, TEMPLATE_NOTES_TEXT_CLASS } from '@/constants/templates'
import type { TemplateNotesCellProps } from '@/types/interfaces/templates'
import { cn } from '@repo/ui/lib/utils'

export function TemplateNotesCell({ title, children }: TemplateNotesCellProps) {
  return (
    <div className={TEMPLATE_NOTES_CELL_CLASS}>
      <span
        aria-hidden
        className="bg-tone absolute top-[2.625rem] left-0 h-5 w-0.5 lg:top-[3.125rem]"
      />
      <h2 className="text-foreground text-[19px] leading-6 font-medium tracking-[-0.02em]">
        {title}
      </h2>
      <div className={cn(TEMPLATE_NOTES_TEXT_CLASS, 'mt-4')}>{children}</div>
    </div>
  )
}
