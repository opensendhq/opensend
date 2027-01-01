import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { TemplateVariableName } from '@/components/templates/template-variable-name'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { TemplateDetailProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function TemplateVariables({ template }: TemplateDetailProps) {
  if (template.variables.length === 0) return null

  return (
    <HomepageSection>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
        <HomepageHeading
          lead={m['templates.variablesLead']()}
          rest={m['templates.variablesRest']()}
        />
        <Reveal className="mt-8">
          <ResponsiveTable
            label={m['templates.variablesTable']()}
            head={[
              m['templates.variableName'](),
              m['templates.variableHolds'](),
              m['templates.variableKind'](),
              m['templates.variableDefault'](),
            ]}
            rows={template.variables.map((variable) => [
              `{{${variable.name}}}`,
              variable.label,
              variable.kind,
              variable.default ?? m['templates.variableNone'](),
            ])}
            cell={(value, column) => (column > 0 ? value : <TemplateVariableName name={value} />)}
          />
        </Reveal>
      </div>
    </HomepageSection>
  )
}
