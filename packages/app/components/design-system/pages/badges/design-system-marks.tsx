import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_MARKS_CHECK_STATES,
  DESIGN_SYSTEM_MARKS_FILES,
  DESIGN_SYSTEM_MARKS_STEPS,
  DESIGN_SYSTEM_MARKS_TERMINAL_SIZES,
} from '@/constants/design-system-marks'
import { CheckboxMark } from '@repo/ui/components/checkbox-mark'
import { FileTypeIcon } from '@repo/ui/components/file-type-icon'

export function DesignSystemMarks() {

  return (
    <>
      
      
      <DesignSystemExample
        title="Checkbox mark" uses={['checkbox-mark']}
        note="<CheckboxMark checked>"
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="flex flex-wrap items-center gap-5">
          {DESIGN_SYSTEM_MARKS_CHECK_STATES.map((state) => (
            <span key={state.id} className="flex items-center gap-2 text-sm">
              <CheckboxMark checked={state.checked} />
              {state.label}
            </span>
          ))}
        </div>
        <div>
          <ol className="grid max-w-sm gap-2">
            {DESIGN_SYSTEM_MARKS_STEPS.map((step) => (
              <li key={step.id} className="flex items-center gap-2.5">
                <CheckboxMark checked={step.done} />
                <span className="min-w-0 flex-1 truncate text-sm">{step.label}</span>
                <span className="text-muted-foreground shrink-0 font-mono text-xs">
                  {step.detail}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="File type icon" uses={['file-type-icon']}
        note="<FileTypeIcon filename>"
        bodyClassName="grid items-start gap-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          {DESIGN_SYSTEM_MARKS_FILES.map((filename) => (
            <span
              key={filename}
              className="bg-background inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm"
            >
              <FileTypeIcon filename={filename} />
              {filename}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-6">
          {DESIGN_SYSTEM_MARKS_TERMINAL_SIZES.map((size) => (
            <span
              key={size.id}
              className="text-muted-foreground flex flex-col items-center gap-1.5 font-mono text-xs"
            >
              <span className="text-foreground">
                
              </span>
              {size.label}
            </span>
          ))}
        </div>
      </DesignSystemExample>
      
      
    </>
  )
}
