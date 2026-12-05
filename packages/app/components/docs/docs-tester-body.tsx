import { DOCS_FIELD_LABEL_CLASS, DOCS_JSON } from '@/constants/docs'
import { DOCS_TESTER_SECTION_CLASS } from '@/constants/docs-tester'
import type { DocsTesterBodyProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeEditor } from '@repo/ui/components/code-editor'

export function DocsTesterBody({ value, changed, onChange, onReset }: DocsTesterBodyProps) {
  return (
    <div className={DOCS_TESTER_SECTION_CLASS}>
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className={DOCS_FIELD_LABEL_CLASS}>{m['docs.tester.body']()}</p>
        {changed ? (
          <Button type="button" variant="quiet" size="tiny" onClick={onReset}>
            {m['docs.tester.reset']()}
          </Button>
        ) : null}
      </div>
      <CodeEditor
        value={value}
        onValueChange={onChange}
        language={DOCS_JSON}
        label={m['docs.tester.body']()}
        className="bg-card max-h-[22rem] min-h-40 rounded-lg border"
      />
    </div>
  )
}
