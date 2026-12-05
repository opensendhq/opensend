import { DashboardDesignInspectorField } from '@/components/dashboard/dashboard-design-inspector-field'
import { DASHBOARD_DESIGN_NEW_IMAGE } from '@/constants/dashboard-design'
import type { DashboardDesignInspectorFieldsProps } from '@/types/interfaces/dashboard-design-panels'

export function DashboardDesignInspectorFields({
  fields,
  block,
  variables,
  onField,
}: DashboardDesignInspectorFieldsProps) {
  return (
    <>
      {fields.map(({ name, field }) => (
        <DashboardDesignInspectorField
          key={name}
          name={name}
          field={field}
          value={block[name] === DASHBOARD_DESIGN_NEW_IMAGE ? '' : block[name]}
          variables={variables}
          onChange={(next) => onField(name, next)}
        />
      ))}
    </>
  )
}
