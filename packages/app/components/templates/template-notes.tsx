import { HomepageSection } from '@/components/homepage/homepage-section'
import { TemplateNotesCell } from '@/components/templates/template-notes-cell'
import {
  TEMPLATE_NOTES_CLASS,
  TEMPLATE_NOTES_LIST_CLASS,
  TEMPLATE_NOTES_SUBJECT_CLASS,
} from '@/constants/templates'
import { templateNotesLoading } from '@/lib/template-notes-loading'
import { templateNoteLinks } from '@/lib/templates'
import type { TemplateDetailProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import { RichText } from '@repo/ui/components/rich-text'
import { COPY_REVEAL_GROUP_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'

export function TemplateNotes({ template }: TemplateDetailProps) {
  const notes = use(templateNotesLoading(template.category))[template.id]
  const links = templateNoteLinks()

  if (!notes) return null

  return (
    <HomepageSection className={TEMPLATE_NOTES_CLASS}>
      <TemplateNotesCell title={m['templates.notes.when']()}>
        <p>
          <RichText text={notes.when} links={links} />
        </p>
      </TemplateNotesCell>
      <TemplateNotesCell title={m['templates.notes.points']()}>
        <ul className={TEMPLATE_NOTES_LIST_CLASS}>
          {notes.points.map((point) => (
            <li key={point}>
              <RichText text={point} links={links} />
            </li>
          ))}
        </ul>
      </TemplateNotesCell>
      <TemplateNotesCell title={m['templates.notes.subjects']()}>
        <ul className="divide-y border-y">
          {notes.subjects.map((subject) => (
            <li key={subject} className={cn(COPY_REVEAL_GROUP_CLASS, TEMPLATE_NOTES_SUBJECT_CLASS)}>
              <span className="min-w-0 [overflow-wrap:anywhere]">{subject}</span>
              <CopyButton value={subject} label={m['templates.notes.copySubject']()} />
            </li>
          ))}
        </ul>
      </TemplateNotesCell>
      <TemplateNotesCell title={m['templates.notes.leaveOut']()}>
        <p>
          <RichText text={notes.leaveOut} links={links} />
        </p>
      </TemplateNotesCell>
    </HomepageSection>
  )
}
