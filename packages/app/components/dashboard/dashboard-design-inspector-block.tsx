import { DashboardDesignAlignRow } from '@/components/dashboard/dashboard-design-align-row'
import { DashboardDesignClassField } from '@/components/dashboard/dashboard-design-class-field'
import { DashboardDesignCodeField } from '@/components/dashboard/dashboard-design-code-field'
import { DashboardDesignDarkControls } from '@/components/dashboard/dashboard-design-dark-controls'
import { DashboardDesignImageSource } from '@/components/dashboard/dashboard-design-image-source'
import { DashboardDesignInspectorActions } from '@/components/dashboard/dashboard-design-inspector-actions'
import { DashboardDesignInspectorBreadcrumb } from '@/components/dashboard/dashboard-design-inspector-breadcrumb'
import { DashboardDesignInspectorFields } from '@/components/dashboard/dashboard-design-inspector-fields'
import { DashboardDesignInspectorHeader } from '@/components/dashboard/dashboard-design-inspector-header'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import { DashboardDesignInspectorText } from '@/components/dashboard/dashboard-design-inspector-text'
import { DashboardDesignPhoneControls } from '@/components/dashboard/dashboard-design-phone-controls'
import { DashboardDesignStyleControls } from '@/components/dashboard/dashboard-design-style-controls'
import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CODE_DIALOG_DESCRIPTION,
  DASHBOARD_DESIGN_CODE_DIALOG_TITLE,
  DASHBOARD_DESIGN_CODE_HINT,
  DASHBOARD_DESIGN_CODE_LABEL,
  DASHBOARD_DESIGN_SECTION_CODE,
} from '@/constants/dashboard-design-code'
import { DASHBOARD_DESIGN_SECTION_ADVANCED } from '@/constants/dashboard-design-devices'
import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_ALIGN_KINDS,
  DASHBOARD_DESIGN_CONTENT_ROWS,
  DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS,
  DASHBOARD_DESIGN_SECTION_ACTIONS,
  DASHBOARD_DESIGN_SECTION_CONTENT,
  DASHBOARD_DESIGN_SECTION_ELEMENT,
} from '@/constants/dashboard-design-panels-inspector'
import { designIsText, designPlanAction, designSiblingCount } from '@/lib/dashboard-design'
import { DashboardDesignCodeContext, designCodePreview } from '@/lib/dashboard-design-code'
import {
  designAncestors,
  designConvertKinds,
  designConverted,
  designFieldsOf,
  designWithField,
} from '@/lib/dashboard-design-inspector'
import { designImagesOf } from '@/lib/dashboard-design-image'
import { designAddColumn } from '@/lib/dashboard-design-layers'
import { designWithDark, designWithStyle } from '@/lib/dashboard-design-style'
import type { DashboardDesignInspectorBlockProps } from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignAction, DashboardDesignChange } from '@/types/types/dashboard-design'
import {
  DASHBOARD_DESIGN_HTML_MAX,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_TEXT_MAX,
} from '@repo/api/constants/dashboard-design'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { use } from 'react'

export function DashboardDesignInspectorBlock({
  body,
  row,
  onChange,
  onPatch,
  onSelect,
  colours,
  variables,
}: DashboardDesignInspectorBlockProps) {
  const { block, path } = row
  const detail = DASHBOARD_DESIGN_KIND_DETAILS[block.kind]
  const fields = designFieldsOf(block.kind)
  const trail = designAncestors(body, path)
  const aligns = DASHBOARD_DESIGN_ALIGN_KINDS.includes(block.kind)
  const texts = designIsText(block.kind)
  const { css } = use(DashboardDesignCodeContext)

  const patch = (change: DashboardDesignChange) => onPatch(block.id, change)

  const act = (action: DashboardDesignAction) => {
    const plan = designPlanAction(body, block.id, action)
    if (!plan) return
    if (plan.body) onChange(plan.body, block.id)
    if (action === DASHBOARD_DESIGN_ACTIONS.REMOVE) {
      onSelect(trail[trail.length - 1]?.id ?? null)
      return
    }
    if (plan.select !== undefined) onSelect(plan.select)
  }

  return (
    <>
      <DashboardDesignInspectorHeader icon={detail.icon} title={detail.label()}>
        <DashboardDesignInspectorBreadcrumb trail={trail} current={block} onSelect={onSelect} />
      </DashboardDesignInspectorHeader>
      <ScrollFade className={DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS}>
        {texts ? (
          <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_CONTENT()}>
            <DashboardDesignInspectorText
              value={block.text ?? ''}
              label={DASHBOARD_DESIGN_SECTION_CONTENT()}
              rows={DASHBOARD_DESIGN_CONTENT_ROWS}
              max={DASHBOARD_DESIGN_TEXT_MAX}
              variables={variables}
              onText={(text) => patch((current) => ({ ...current, text }))}
            />
          </DashboardDesignInspectorSection>
        ) : null}
        {block.kind === DASHBOARD_DESIGN_KINDS.HTML ? (
          <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_CODE()}>
            <DashboardDesignCodeField
              value={block.text ?? ''}
              label={DASHBOARD_DESIGN_CODE_LABEL()}
              language={CODE_LANGUAGES.HTML}
              max={DASHBOARD_DESIGN_HTML_MAX}
              hint={DASHBOARD_DESIGN_CODE_HINT()}
              dialogTitle={DASHBOARD_DESIGN_CODE_DIALOG_TITLE()}
              dialogDescription={DASHBOARD_DESIGN_CODE_DIALOG_DESCRIPTION()}
              variables={variables}
              preview={(code) => designCodePreview(css, code)}
              onText={(text) => patch((current) => ({ ...current, text }))}
            />
          </DashboardDesignInspectorSection>
        ) : null}
        {fields.length > 0 || aligns ? (
          <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_ELEMENT()}>
            <DashboardDesignInspectorFields
              fields={fields}
              block={block}
              variables={variables}
              onField={(name, next) => patch((current) => designWithField(current, name, next))}
            />
            {block.kind === DASHBOARD_DESIGN_KINDS.IMG ? (
              <DashboardDesignImageSource
                src={block.src}
                others={designImagesOf(body, block.id)}
                onPick={(src) => patch((current) => ({ ...current, src }))}
              />
            ) : null}
            {aligns ? (
              <DashboardDesignAlignRow
                value={block.align}
                onChange={(next) => patch((current) => designWithField(current, 'align', next))}
              />
            ) : null}
          </DashboardDesignInspectorSection>
        ) : null}
        <DashboardDesignStyleControls
          kind={block.kind}
          style={block.style}
          onStyle={(change) => patch((current) => designWithStyle(current, change))}
          colours={colours}
        />
        <DashboardDesignPhoneControls
          block={block}
          onOnly={(next) => patch((current) => designWithField(current, 'only', next))}
          onStack={(next) =>
            patch((current) => designWithField(current, 'stack', next ? true : undefined))
          }
        />
        <DashboardDesignDarkControls
          style={block.style}
          dark={block.dark}
          onDark={(change) => patch((current) => designWithDark(current, change))}
          colours={colours}
          border
        />
        <DashboardDesignInspectorSection
          title={DASHBOARD_DESIGN_SECTION_ADVANCED()}
          defaultOpen={Boolean(block.className)}
        >
          <DashboardDesignClassField
            value={block.className}
            onChange={(next) => patch((current) => designWithField(current, 'className', next))}
          />
        </DashboardDesignInspectorSection>
        <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_ACTIONS()}>
          <DashboardDesignInspectorActions
            kind={block.kind}
            kinds={designConvertKinds(body, path)}
            index={path[path.length - 1] ?? 0}
            count={designSiblingCount(body, path)}
            hasParent={trail.length > 0}
            onAction={act}
            onConvert={(next) => patch((current) => designConverted(current, next))}
            onAddColumn={() => {
              const placed = designAddColumn(body, block.id)
              if (!placed) return
              onChange(placed.body, placed.id)
              onSelect(placed.id)
            }}
          />
        </DashboardDesignInspectorSection>
      </ScrollFade>
    </>
  )
}
