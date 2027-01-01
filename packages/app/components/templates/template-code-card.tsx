import { TemplateCodeActions } from '@/components/templates/template-code-actions'
import { TEMPLATE_CODE_FACE_ORDER, TEMPLATE_CODE_FACE_SPECS } from '@/constants/templates-code'
import { templateCodeLoading } from '@/lib/template-code'
import type { TemplateCodeProps } from '@/types/interfaces/templates'
import { ArrowClockwise, Code } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeTabList } from '@repo/ui/components/code-tab-list'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { cn } from '@repo/ui/lib/utils'
import { startTransition, use, useDeferredValue, useState } from 'react'

export function TemplateCodeCard({ template, view }: TemplateCodeProps) {
  const [attempt, setAttempt] = useState(0)
  const look = useDeferredValue(view.look)
  const waiting = look !== view.look
  const code = use(templateCodeLoading(template, look, attempt))

  const again = async () => {
    await templateCodeLoading(template, look, attempt + 1)
    startTransition(() => setAttempt(attempt + 1))
  }

  if (!code) {
    return (
      <EmptySlot
        framed
        icon={Code}
        title={m['templates.code.failedTitle']()}
        description={m['templates.code.failedLine']()}
        action={{
          label: m['templates.code.again'](),
          icon: ArrowClockwise,
          onClick: again,
          retry: true,
        }}
      />
    )
  }

  return (
    <div
      inert={waiting}
      aria-busy={waiting}
      className={cn('grid min-w-0 transition-opacity', waiting && 'opacity-60')}
    >
      <h3 className="sr-only">{TEMPLATE_CODE_FACE_SPECS[view.face].label()}</h3>
      <CodeFigure
        fold
        tabbed
        plain={import.meta.env.SSR}
        code={code[view.face]}
        language={TEMPLATE_CODE_FACE_SPECS[view.face].language}
        caption={
          <CodeTabList
            label={m['templates.code.faces']()}
            items={TEMPLATE_CODE_FACE_ORDER.map((face) => ({
              value: face,
              label: TEMPLATE_CODE_FACE_SPECS[face].label(),
              mark: TEMPLATE_CODE_FACE_SPECS[face].mark,
            }))}
            value={view.face}
            onValueChange={view.changeFace}
          />
        }
        actions={
          <TemplateCodeActions
            code={code[view.face]}
            face={view.face}
            file={`${template.id}-${look}`}
          />
        }
        className="shadow-raised min-w-0"
      />
      {TEMPLATE_CODE_FACE_ORDER.filter((face) => face !== view.face).map((face) => (
        <div key={face} data-state="inactive" className="data-[state=inactive]:hidden">
          <h3>{TEMPLATE_CODE_FACE_SPECS[face].label()}</h3>
          <pre>
            <code data-language={TEMPLATE_CODE_FACE_SPECS[face].fence}>{code[face]}</code>
          </pre>
        </div>
      ))}
    </div>
  )
}
