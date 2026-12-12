import { DASHBOARD_BODY_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_DESIGN_FIELD,
  DASHBOARD_DESIGN_HTML_FIELD,
  DASHBOARD_DESIGN_TEXT_FIELD,
  dashboardDesignHtmlGiven,
  dashboardDesignHtmlMessage,
  dashboardDesignTextGiven,
} from '#api/constants/dashboard-design'
import { designAfter } from '#api/lib/dashboard/design-operations'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { designWithIds } from '#api/lib/dashboard/design-schemas'
import { invalidBecause, refused } from '#api/lib/dashboard/errors'
import type {
  DashboardDesign,
  DashboardDesignDraft,
  DashboardDesignedBody,
  DashboardDesignedInput,
  DashboardDesignHolder,
  DashboardDesignOperation,
} from '#api/types/interfaces/dashboard-design'
import { z } from 'zod'

const besideDesign = (
  holder: DashboardDesignHolder,
  ctx: z.RefinementCtx,
  html: boolean,
  text: boolean,
): void => {
  if (html) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [DASHBOARD_DESIGN_HTML_FIELD],
      message: dashboardDesignHtmlGiven(holder.object),
    })
  }
  if (text) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [DASHBOARD_DESIGN_TEXT_FIELD],
      message: dashboardDesignTextGiven(holder.object),
    })
  }
}

export const designAloneWhenMade =
  (holder: DashboardDesignHolder) =>
  (input: DashboardDesignedInput, ctx: z.RefinementCtx): void => {
    if (!input.design) return
    besideDesign(
      holder,
      ctx,
      input.html !== undefined && input.html !== '',
      input.text !== undefined && input.text !== null,
    )
  }

export const designAloneWhenChanged =
  (holder: DashboardDesignHolder) =>
  (input: DashboardDesignedInput, ctx: z.RefinementCtx): void => {
    if (!input.design) return
    besideDesign(holder, ctx, input.html !== undefined, input.text !== undefined)
  }

export const designEdited = (
  holder: DashboardDesignHolder,
  design: DashboardDesign | null | undefined,
  operations: DashboardDesignOperation[],
): DashboardDesignDraft => {
  if (!design) throw refused(holder.written)
  return designAfter(design, operations)
}

export const designedBodyOf = async (
  holder: DashboardDesignHolder,
  held: DashboardDesignedBody,
  given: DashboardDesignedInput,
): Promise<DashboardDesignedBody> => {
  const keepsDesign = given.design === undefined && held.design !== null
  if (keepsDesign && (given.html !== undefined || given.text !== undefined)) {
    throw refused(holder.refusal)
  }
  if (given.design) {
    const design = designWithIds(given.design)
    const compiled = await compileDesign(design)
    if (compiled.html.length > DASHBOARD_BODY_MAX) {
      throw invalidBecause(
        `${DASHBOARD_DESIGN_FIELD}: ${dashboardDesignHtmlMessage(holder.object)}`,
      )
    }
    return { design, html: compiled.html, text: compiled.text }
  }
  return {
    design: keepsDesign ? held.design : null,
    html: given.html === undefined ? held.html : given.html,
    text: given.text === undefined ? held.text : given.text,
  }
}
