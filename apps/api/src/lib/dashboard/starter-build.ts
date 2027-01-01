import {
  DASHBOARD_DESIGN_ALIGNS,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_VALIGNS,
} from '#api/constants/dashboard-design'
import {
  DASHBOARD_STARTER_AMOUNT_COLUMN_WIDTH,
  DASHBOARD_STARTER_AUDIENCES,
  DASHBOARD_STARTER_BORDER_COLOUR,
  DASHBOARD_STARTER_BORDER_SIDES,
  DASHBOARD_STARTER_CELL_PADDING,
  DASHBOARD_STARTER_CODE_PADDING,
  DASHBOARD_STARTER_CODE_SIZE,
  DASHBOARD_STARTER_CODE_TRACKING,
  DASHBOARD_STARTER_FOOTER_LINE_HEIGHT,
  DASHBOARD_STARTER_FOOTER_SIZE,
  DASHBOARD_STARTER_FRAME_MAX_WIDTH,
  DASHBOARD_STARTER_FRAME_PIXELS,
  DASHBOARD_STARTER_FRAME_WIDTH,
  DASHBOARD_STARTER_LABEL_COLUMN_WIDTH,
  DASHBOARD_STARTER_LAYOUTS,
  DASHBOARD_STARTER_MARKETING_ADDRESS,
  DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_HREF,
  DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_TEXT,
  DASHBOARD_STARTER_MONTH_TRACKING,
  DASHBOARD_STARTER_NUMBER_COLUMN_WIDTH,
  DASHBOARD_STARTER_NUMBER_DIGITS,
  DASHBOARD_STARTER_NUMBER_PAD,
  DASHBOARD_STARTER_PANEL_INSET,
  DASHBOARD_STARTER_PANELS,
  DASHBOARD_STARTER_PART_KINDS,
  DASHBOARD_STARTER_ROUND_RADIUS,
  DASHBOARD_STARTER_SMALL_LINE_HEIGHT,
  DASHBOARD_STARTER_SMALL_SIZE,
  DASHBOARD_STARTER_TIGHT_GAP,
  DASHBOARD_STARTER_TILE_WIDTH,
  DASHBOARD_STARTER_TONES,
} from '#api/constants/dashboard-starter-kit'
import {
  DASHBOARD_STARTER_STYLE_DARK,
  DASHBOARD_STARTER_STYLE_TOKENS,
} from '#api/constants/dashboard-starter-styles'
import type { DashboardDesign, DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardStarterActionPart,
  DashboardStarterCalloutPart,
  DashboardStarterCanvas,
  DashboardStarterCodePart,
  DashboardStarterDatePart,
  DashboardStarterDetailRow,
  DashboardStarterDetailsPart,
  DashboardStarterImagePart,
  DashboardStarterItemsPart,
  DashboardStarterLineItemsPart,
  DashboardStarterLink,
  DashboardStarterLinkPart,
  DashboardStarterListItem,
  DashboardStarterQuotePart,
  DashboardStarterSpec,
  DashboardStarterStatusPart,
  DashboardStarterStyleTokens,
} from '#api/types/interfaces/dashboard-starters'
import type { DashboardDesignAlign, DashboardDesignStyle } from '#api/types/types/dashboard-design'
import type {
  DashboardStarterPart,
  DashboardStarterStyle,
  DashboardStarterTone,
} from '#api/types/types/dashboard-starters'

const px = (value: number): string => `${value}px`

const alignOf = (canvas: DashboardStarterCanvas): DashboardDesignAlign =>
  canvas.centered ? DASHBOARD_DESIGN_ALIGNS.CENTER : DASHBOARD_DESIGN_ALIGNS.LEFT

const textBlock = (id: string, text: string, style: DashboardDesignStyle): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.TEXT,
  id,
  text,
  style,
})

const spacing = (first: boolean, last: boolean): DashboardDesignStyle => ({
  ...(first ? { marginTop: '8px' } : {}),
  ...(last ? { marginBottom: '24px' } : {}),
})

const isRuled = (tokens: DashboardStarterStyleTokens): boolean =>
  tokens.panel === DASHBOARD_STARTER_PANELS.RULED

const edgeOf = (tokens: DashboardStarterStyleTokens): string =>
  isRuled(tokens) ? tokens.panelEdge : `1px solid ${tokens.rule}`

const onSurface = (tokens: DashboardStarterStyleTokens): string =>
  tokens.hero ? tokens.heroText : tokens.text

const onSurfaceMuted = (tokens: DashboardStarterStyleTokens): string =>
  tokens.hero ? tokens.heroText : tokens.muted

const surfaceStyle = (tokens: DashboardStarterStyleTokens): DashboardDesignStyle => {
  if (tokens.hero) return { backgroundColor: tokens.hero }
  return {
    ...(tokens.panelFill ? { backgroundColor: tokens.panelFill } : {}),
    ...(tokens.panel === DASHBOARD_STARTER_PANELS.BOXED
      ? { border: `1px solid ${tokens.panelBorder}` }
      : {}),
    ...(isRuled(tokens) ? { border: tokens.panelEdge } : {}),
    ...(tokens.panelRadius ? { borderRadius: px(tokens.panelRadius) } : {}),
  }
}

const paragraph = (
  canvas: DashboardStarterCanvas,
  color: string,
  size: string,
  lineHeight: string,
): DashboardDesignStyle => ({
  color,
  fontFamily: canvas.tokens.bodyFamily,
  fontSize: size,
  lineHeight,
  textAlign: alignOf(canvas),
  margin: '0 0 16px',
})

const textPart = (
  canvas: DashboardStarterCanvas,
  id: string,
  text: string,
  tone: DashboardStarterTone,
): DashboardDesignBlock => {
  const { tokens } = canvas
  if (tone === DASHBOARD_STARTER_TONES.LEAD) {
    return textBlock(id, text, {
      ...paragraph(canvas, tokens.text, px(tokens.leadSize), px(tokens.leadLineHeight)),
      margin: '0 0 20px',
    })
  }
  const color = tone === DASHBOARD_STARTER_TONES.MUTED ? tokens.muted : tokens.body
  return textBlock(
    id,
    text,
    paragraph(canvas, color, px(tokens.bodySize), px(tokens.bodyLineHeight)),
  )
}

const cornerOf = (radius: number, rounded: boolean): string => (rounded ? px(radius) : '0')

const cornersOf = (
  radius: number,
  first: boolean,
  last: boolean,
  left: boolean,
  right: boolean,
): string =>
  [
    cornerOf(radius, first && left),
    cornerOf(radius, first && right),
    cornerOf(radius, last && right),
    cornerOf(radius, last && left),
  ].join(' ')

const cellPadding = (tokens: DashboardStarterStyleTokens, left: boolean, right: boolean): string => {
  const inset = isRuled(tokens) ? 0 : DASHBOARD_STARTER_PANEL_INSET
  return [
    px(DASHBOARD_STARTER_CELL_PADDING),
    px(right ? inset : DASHBOARD_STARTER_CELL_PADDING),
    px(DASHBOARD_STARTER_CELL_PADDING),
    px(left ? inset : 0),
  ].join(' ')
}

const panelCell = (
  tokens: DashboardStarterStyleTokens,
  index: number,
  count: number,
  left: boolean,
  right: boolean,
): DashboardDesignStyle => {
  const first = index === 0
  const last = index === count - 1
  const padding = cellPadding(tokens, left, right)
  const between = `1px solid ${tokens.panelRule}`
  if (isRuled(tokens)) {
    return {
      padding,
      borderTop: first ? tokens.panelEdge : between,
      ...(last ? { borderBottom: tokens.panelEdge } : {}),
    }
  }
  const boxed = tokens.panel === DASHBOARD_STARTER_PANELS.BOXED
  const side = `1px solid ${tokens.panelBorder}`
  return {
    padding,
    ...(tokens.panelFill ? { backgroundColor: tokens.panelFill } : {}),
    ...(first ? (boxed ? { borderTop: side } : {}) : { borderTop: between }),
    ...(boxed && last ? { borderBottom: side } : {}),
    ...(boxed && left ? { borderLeft: side } : {}),
    ...(boxed && right ? { borderRight: side } : {}),
    ...(tokens.panelRadius
      ? { borderRadius: cornersOf(tokens.panelRadius, first, last, left, right) }
      : {}),
  }
}

const labelText = (
  canvas: DashboardStarterCanvas,
  id: string,
  text: string,
  align: DashboardDesignAlign,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return textBlock(id, text, {
    color: tokens.labelColor,
    fontFamily: tokens.bodyFamily,
    fontSize: px(tokens.bodySize - 1),
    lineHeight: '20px',
    textAlign: align,
    margin: '0',
    ...(tokens.labelItalic ? { fontStyle: 'italic' } : {}),
  })
}

const valueText = (
  canvas: DashboardStarterCanvas,
  id: string,
  row: DashboardStarterDetailRow,
  size: number,
  align: DashboardDesignAlign,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return textBlock(id, row.value, {
    color: tokens.valueColor,
    fontFamily: row.mono ? tokens.monoFamily : tokens.valueFamily,
    fontSize: px(size),
    fontWeight: tokens.valueWeight,
    lineHeight: px(size + 6),
    textAlign: align,
    margin: '0',
  })
}

const gridRow = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterDetailsPart,
  row: DashboardStarterDetailRow,
  index: number,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const count = part.rows.length
  const n = index + 1
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: `${part.id}-row-${n}`,
    style: spacing(index === 0, index === count - 1),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-label-cell-${n}`,
        width: DASHBOARD_STARTER_LABEL_COLUMN_WIDTH,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        style: panelCell(tokens, index, count, true, false),
        children: [
          labelText(canvas, `${part.id}-label-${n}`, row.label, DASHBOARD_DESIGN_ALIGNS.LEFT),
        ],
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-value-cell-${n}`,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        style: panelCell(tokens, index, count, false, true),
        children: [
          valueText(
            canvas,
            `${part.id}-value-${n}`,
            row,
            tokens.bodySize - 1,
            DASHBOARD_DESIGN_ALIGNS.LEFT,
          ),
        ],
      },
    ],
  }
}

const stackedRow = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterDetailsPart,
  row: DashboardStarterDetailRow,
  index: number,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const count = part.rows.length
  const n = index + 1
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: `${part.id}-row-${n}`,
    style: spacing(index === 0, index === count - 1),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-cell-${n}`,
        align: DASHBOARD_DESIGN_ALIGNS.CENTER,
        style: {
          ...panelCell(tokens, index, count, true, true),
          textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
        },
        children: [
          labelText(canvas, `${part.id}-label-${n}`, row.label, DASHBOARD_DESIGN_ALIGNS.CENTER),
          valueText(
            canvas,
            `${part.id}-value-${n}`,
            row,
            tokens.bodySize + 1,
            DASHBOARD_DESIGN_ALIGNS.CENTER,
          ),
        ],
      },
    ],
  }
}

const detailsPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterDetailsPart,
): DashboardDesignBlock[] =>
  part.rows.map((row, index) =>
    canvas.centered ? stackedRow(canvas, part, row, index) : gridRow(canvas, part, row, index),
  )

const actionPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterActionPart,
): DashboardDesignBlock[] => {
  const { tokens } = canvas
  const button: DashboardDesignBlock = {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, !part.secondary),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-col`,
        align: alignOf(canvas),
        style: { textAlign: alignOf(canvas) },
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.BUTTON,
            id: `${part.id}-primary`,
            href: part.primary.href,
            text: part.primary.text,
            style: {
              backgroundColor: tokens.button,
              color: tokens.buttonText,
              borderRadius: px(tokens.buttonRadius),
              padding: tokens.buttonPadding,
              fontFamily: tokens.bodyFamily,
              fontSize: px(tokens.buttonSize),
              fontWeight: tokens.buttonWeight,
              lineHeight: '20px',
              textDecoration: 'none',
              display: 'inline-block',
            },
          },
        ],
      },
    ],
  }
  if (!part.secondary) return [button]
  return [
    button,
    {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: `${part.id}-alt`,
      style: spacing(false, true),
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: `${part.id}-alt-col`,
          align: alignOf(canvas),
          style: { padding: '14px 0 0', textAlign: alignOf(canvas) },
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.LINK,
              id: `${part.id}-secondary`,
              href: part.secondary.href,
              text: part.secondary.text,
              style: {
                color: tokens.accent,
                display: 'block',
                fontFamily: tokens.bodyFamily,
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '20px',
                textAlign: alignOf(canvas),
                textDecoration: 'underline',
              },
            },
          ],
        },
      ],
    },
  ]
}

const codePart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterCodePart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-cell`,
        align: DASHBOARD_DESIGN_ALIGNS.CENTER,
        style: {
          ...surfaceStyle(tokens),
          padding: DASHBOARD_STARTER_CODE_PADDING,
          textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
        },
        children: [
          textBlock(`${part.id}-value`, part.code, {
            color: onSurface(tokens),
            fontFamily: tokens.monoFamily,
            fontSize: DASHBOARD_STARTER_CODE_SIZE,
            fontWeight: '600',
            letterSpacing: DASHBOARD_STARTER_CODE_TRACKING,
            lineHeight: '40px',
            textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
            margin: '0',
          }),
        ],
      },
    ],
  }
}

const itemTitle = (
  canvas: DashboardStarterCanvas,
  id: string,
  { title, href }: DashboardStarterListItem,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const style: DashboardDesignStyle = {
    color: tokens.text,
    fontFamily: tokens.bodyFamily,
    fontSize: px(tokens.bodySize + 1),
    fontWeight: '600',
    lineHeight: px(tokens.bodyLineHeight),
    textAlign: alignOf(canvas),
    margin: '0',
  }
  if (!href) return textBlock(id, title, style)
  return {
    kind: DASHBOARD_DESIGN_KINDS.LINK,
    id,
    href,
    text: title,
    style: { ...style, color: tokens.accent, display: 'block', textDecoration: 'underline' },
  }
}

const itemsPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterItemsPart,
): DashboardDesignBlock[] => {
  const { tokens } = canvas
  const count = part.items.length
  return part.items.map((item, index): DashboardDesignBlock => {
    const n = index + 1
    const rules: DashboardDesignStyle = {
      padding: '14px 0',
      borderTop: index === 0 ? edgeOf(tokens) : `1px solid ${tokens.rule}`,
      ...(index === count - 1 ? { borderBottom: edgeOf(tokens) } : {}),
    }
    const content: DashboardDesignBlock = {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: `${part.id}-item-cell-${n}`,
      valign: DASHBOARD_DESIGN_VALIGNS.TOP,
      style: { ...rules, textAlign: alignOf(canvas) },
      children: [
        itemTitle(canvas, `${part.id}-item-title-${n}`, item),
        ...(item.text
          ? [
              textBlock(`${part.id}-item-text-${n}`, item.text, {
                color: tokens.muted,
                fontFamily: tokens.bodyFamily,
                fontSize: px(tokens.bodySize),
                lineHeight: px(tokens.bodyLineHeight - 2),
                textAlign: alignOf(canvas),
                margin: '2px 0 0',
              }),
            ]
          : []),
      ],
    }
    const number: DashboardDesignBlock = {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: `${part.id}-item-number-${n}`,
      width: DASHBOARD_STARTER_NUMBER_COLUMN_WIDTH,
      valign: DASHBOARD_DESIGN_VALIGNS.TOP,
      style: rules,
      children: [
        textBlock(
          `${part.id}-item-index-${n}`,
          String(n).padStart(DASHBOARD_STARTER_NUMBER_DIGITS, DASHBOARD_STARTER_NUMBER_PAD),
          {
            color: tokens.accent,
            fontFamily: tokens.headingFamily,
            fontSize: px(tokens.bodySize + 1),
            fontWeight: '700',
            lineHeight: px(tokens.bodyLineHeight),
            margin: '0',
          },
        ),
      ],
    }
    return {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: `${part.id}-item-${n}`,
      style: spacing(index === 0, index === count - 1),
      children: part.numbered ? [number, content] : [content],
    }
  })
}

const lineCell = (
  canvas: DashboardStarterCanvas,
  id: string,
  text: string,
  align: DashboardDesignAlign,
  strong: boolean,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return textBlock(id, text, {
    color: strong ? tokens.text : tokens.muted,
    fontFamily: tokens.bodyFamily,
    fontSize: px(strong ? tokens.bodySize : tokens.bodySize - 1),
    fontWeight: strong ? '600' : '400',
    lineHeight: '22px',
    textAlign: align,
    margin: '0',
  })
}

const lineItemsPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterLineItemsPart,
): DashboardDesignBlock[] => {
  const { tokens } = canvas
  const lineBorder = (index: number): string =>
    index === 0 ? edgeOf(tokens) : `1px solid ${tokens.rule}`
  return [
    ...part.items.map(
      (item, index): DashboardDesignBlock => ({
        kind: DASHBOARD_DESIGN_KINDS.ROW,
        id: `${part.id}-line-${index + 1}`,
        style: spacing(index === 0, false),
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: `${part.id}-line-name-${index + 1}`,
            valign: DASHBOARD_DESIGN_VALIGNS.TOP,
            style: { padding: '12px 12px 12px 0', borderTop: lineBorder(index) },
            children: [
              lineCell(
                canvas,
                `${part.id}-line-title-${index + 1}`,
                item.name,
                DASHBOARD_DESIGN_ALIGNS.LEFT,
                true,
              ),
              ...(item.detail
                ? [
                    lineCell(
                      canvas,
                      `${part.id}-line-detail-${index + 1}`,
                      item.detail,
                      DASHBOARD_DESIGN_ALIGNS.LEFT,
                      false,
                    ),
                  ]
                : []),
            ],
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: `${part.id}-line-amount-${index + 1}`,
            valign: DASHBOARD_DESIGN_VALIGNS.TOP,
            width: DASHBOARD_STARTER_AMOUNT_COLUMN_WIDTH,
            style: { padding: '12px 0', borderTop: lineBorder(index) },
            children: [
              lineCell(
                canvas,
                `${part.id}-line-price-${index + 1}`,
                item.amount,
                DASHBOARD_DESIGN_ALIGNS.RIGHT,
                true,
              ),
            ],
          },
        ],
      }),
    ),
    {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: `${part.id}-total`,
      style: spacing(part.items.length === 0, true),
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: `${part.id}-total-label`,
          valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
          style: { padding: '14px 12px 0 0', borderTop: tokens.strongRule },
          children: [
            lineCell(
              canvas,
              `${part.id}-total-name`,
              part.total.label,
              DASHBOARD_DESIGN_ALIGNS.LEFT,
              true,
            ),
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: `${part.id}-total-amount`,
          valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
          width: DASHBOARD_STARTER_AMOUNT_COLUMN_WIDTH,
          style: { padding: '14px 0 0', borderTop: tokens.strongRule },
          children: [
            textBlock(`${part.id}-total-value`, part.total.value, {
              color: tokens.text,
              fontFamily: tokens.headingFamily,
              fontSize: '20px',
              fontWeight: tokens.headingWeight,
              lineHeight: '26px',
              textAlign: DASHBOARD_DESIGN_ALIGNS.RIGHT,
              margin: '0',
            }),
          ],
        },
      ],
    },
  ]
}

const quotePart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterQuotePart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-cell`,
        style: canvas.centered
          ? { padding: '4px 0', textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER }
          : {
              borderLeft: `${px(tokens.trackWidth)} solid ${tokens.highlight}`,
              padding: '2px 0 2px 18px',
            },
        children: [
          textBlock(`${part.id}-text`, part.text, {
            color: tokens.text,
            fontFamily: tokens.headingFamily,
            fontSize: '19px',
            fontStyle: 'italic',
            fontWeight: '500',
            lineHeight: '29px',
            textAlign: alignOf(canvas),
            margin: '0',
          }),
          ...(part.cite
            ? [
                textBlock(`${part.id}-cite`, part.cite, {
                  color: tokens.muted,
                  fontFamily: tokens.bodyFamily,
                  fontSize: DASHBOARD_STARTER_SMALL_SIZE,
                  lineHeight: DASHBOARD_STARTER_SMALL_LINE_HEIGHT,
                  textAlign: alignOf(canvas),
                  margin: '8px 0 0',
                }),
              ]
            : []),
        ],
      },
    ],
  }
}

const monthText = (
  tokens: DashboardStarterStyleTokens,
  id: string,
  text: string,
  size: number,
): DashboardDesignBlock =>
  textBlock(id, text, {
    color: tokens.hero ? tokens.heroText : tokens.accent,
    fontFamily: tokens.bodyFamily,
    fontSize: px(size),
    fontWeight: '700',
    letterSpacing: DASHBOARD_STARTER_MONTH_TRACKING,
    lineHeight: px(size + 4),
    textTransform: 'uppercase',
    textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
    margin: '0',
  })

const dayText = (
  tokens: DashboardStarterStyleTokens,
  id: string,
  text: string,
  size: number,
): DashboardDesignBlock =>
  textBlock(id, text, {
    color: onSurface(tokens),
    fontFamily: tokens.headingFamily,
    fontSize: px(size),
    fontWeight: tokens.headingWeight,
    lineHeight: px(size + 4),
    textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
    margin: '2px 0 0',
  })

const dateTitle = (
  tokens: DashboardStarterStyleTokens,
  id: string,
  text: string,
  color: string,
  align: DashboardDesignAlign,
): DashboardDesignBlock =>
  textBlock(id, text, {
    color,
    fontFamily: tokens.bodyFamily,
    fontSize: px(tokens.bodySize + 1),
    fontWeight: '600',
    lineHeight: '24px',
    textAlign: align,
    margin: '0',
  })

const dateDetail = (
  tokens: DashboardStarterStyleTokens,
  id: string,
  text: string,
  color: string,
  align: DashboardDesignAlign,
): DashboardDesignBlock =>
  textBlock(id, text, {
    color,
    fontFamily: tokens.bodyFamily,
    fontSize: px(tokens.bodySize),
    lineHeight: '22px',
    textAlign: align,
    margin: '2px 0 0',
  })

const stackedDate = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterDatePart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-tile`,
        align: DASHBOARD_DESIGN_ALIGNS.CENTER,
        style: {
          ...surfaceStyle(tokens),
          padding: '22px 16px 24px',
          textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
        },
        children: [
          monthText(tokens, `${part.id}-month`, part.month, 13),
          dayText(tokens, `${part.id}-day`, part.day, 48),
          dateTitle(
            tokens,
            `${part.id}-title`,
            part.title,
            onSurface(tokens),
            DASHBOARD_DESIGN_ALIGNS.CENTER,
          ),
          ...(part.text
            ? [
                dateDetail(
                  tokens,
                  `${part.id}-detail`,
                  part.text,
                  onSurfaceMuted(tokens),
                  DASHBOARD_DESIGN_ALIGNS.CENTER,
                ),
              ]
            : []),
        ],
      },
    ],
  }
}

const tiledDate = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterDatePart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-tile`,
        width: DASHBOARD_STARTER_TILE_WIDTH,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        align: DASHBOARD_DESIGN_ALIGNS.CENTER,
        style: {
          ...surfaceStyle(tokens),
          padding: '10px 0 12px',
          textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
        },
        children: [
          monthText(tokens, `${part.id}-month`, part.month, 12),
          dayText(tokens, `${part.id}-day`, part.day, 28),
        ],
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-text`,
        valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
        style: { padding: '0 0 0 18px' },
        children: [
          dateTitle(
            tokens,
            `${part.id}-title`,
            part.title,
            tokens.text,
            DASHBOARD_DESIGN_ALIGNS.LEFT,
          ),
          ...(part.text
            ? [
                dateDetail(
                  tokens,
                  `${part.id}-detail`,
                  part.text,
                  tokens.muted,
                  DASHBOARD_DESIGN_ALIGNS.LEFT,
                ),
              ]
            : []),
        ],
      },
    ],
  }
}

const statusPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterStatusPart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const last = part.steps.length - 1
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: part.steps.map(
      (step, index): DashboardDesignBlock => ({
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-step-${index + 1}`,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        style: {
          borderTop: `${px(tokens.trackWidth)} solid ${index <= part.current ? tokens.highlight : tokens.rule}`,
          padding: index === last ? '10px 0 0' : '10px 6px 0 0',
        },
        children: [
          textBlock(`${part.id}-label-${index + 1}`, step, {
            color: index <= part.current ? tokens.text : tokens.muted,
            fontFamily: tokens.bodyFamily,
            fontSize: '12px',
            fontWeight: index === part.current ? '700' : '500',
            lineHeight: '16px',
            textAlign: alignOf(canvas),
            wordBreak: 'break-word',
            margin: '0',
          }),
        ],
      }),
    ),
  }
}

const linkPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterLinkPart,
): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.LINK,
  id: part.id,
  href: part.href,
  text: part.text,
  style: {
    color: canvas.tokens.accent,
    display: 'block',
    fontFamily: canvas.tokens.bodyFamily,
    fontSize: px(canvas.tokens.bodySize - 1),
    fontWeight: '500',
    lineHeight: '22px',
    margin: '0 0 16px',
    textAlign: alignOf(canvas),
    textDecoration: 'underline',
  },
})

const calloutPart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterCalloutPart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: part.id,
    style: spacing(true, true),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${part.id}-cell`,
        align: alignOf(canvas),
        style: { ...surfaceStyle(tokens), padding: '16px 20px', textAlign: alignOf(canvas) },
        children: [
          ...(part.title
            ? [
                textBlock(`${part.id}-title`, part.title, {
                  color: onSurface(tokens),
                  fontFamily: tokens.bodyFamily,
                  fontSize: px(tokens.bodySize),
                  fontWeight: '600',
                  lineHeight: px(tokens.bodyLineHeight),
                  textAlign: alignOf(canvas),
                  margin: '0 0 4px',
                }),
              ]
            : []),
          textBlock(`${part.id}-text`, part.text, {
            color: tokens.hero ? tokens.heroText : tokens.body,
            fontFamily: tokens.bodyFamily,
            fontSize: px(tokens.bodySize),
            lineHeight: px(tokens.bodyLineHeight),
            textAlign: alignOf(canvas),
            margin: '0',
          }),
        ],
      },
    ],
  }
}

const imageRadius = (
  tokens: DashboardStarterStyleTokens,
  part: DashboardStarterImagePart,
): DashboardDesignStyle => {
  if (part.round) return { borderRadius: DASHBOARD_STARTER_ROUND_RADIUS }
  return tokens.panelRadius ? { borderRadius: px(tokens.panelRadius) } : {}
}

const imagePart = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterImagePart,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const full = DASHBOARD_STARTER_FRAME_PIXELS - 2 * tokens.gutter
  const width = part.width ? Math.min(part.width, full) : full
  return {
    kind: DASHBOARD_DESIGN_KINDS.IMG,
    id: part.id,
    src: part.src,
    alt: part.alt,
    width,
    style: {
      width: part.width ? px(width) : DASHBOARD_STARTER_FRAME_WIDTH,
      maxWidth: px(width),
      display: 'block',
      marginTop: '8px',
      marginBottom: '24px',
      ...(canvas.centered ? { marginLeft: 'auto', marginRight: 'auto' } : {}),
      ...imageRadius(tokens, part),
    },
  }
}

const partBlocks = (
  canvas: DashboardStarterCanvas,
  part: DashboardStarterPart,
): DashboardDesignBlock[] => {
  const { tokens } = canvas
  switch (part.part) {
    case DASHBOARD_STARTER_PART_KINDS.TEXT:
      return [textPart(canvas, part.id, part.text, part.tone ?? DASHBOARD_STARTER_TONES.BODY)]
    case DASHBOARD_STARTER_PART_KINDS.NOTE:
      return [
        textBlock(
          part.id,
          part.text,
          paragraph(
            canvas,
            tokens.muted,
            DASHBOARD_STARTER_SMALL_SIZE,
            DASHBOARD_STARTER_SMALL_LINE_HEIGHT,
          ),
        ),
      ]
    case DASHBOARD_STARTER_PART_KINDS.SIGN_OFF:
      return [
        textBlock(part.id, part.text, {
          ...paragraph(canvas, tokens.text, px(tokens.bodySize), px(tokens.bodyLineHeight)),
          fontWeight: '500',
          margin: DASHBOARD_STARTER_TIGHT_GAP,
        }),
      ]
    case DASHBOARD_STARTER_PART_KINDS.DETAILS:
      return detailsPart(canvas, part)
    case DASHBOARD_STARTER_PART_KINDS.ACTION:
      return actionPart(canvas, part)
    case DASHBOARD_STARTER_PART_KINDS.CODE:
      return [codePart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.ITEMS:
      return itemsPart(canvas, part)
    case DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS:
      return lineItemsPart(canvas, part)
    case DASHBOARD_STARTER_PART_KINDS.QUOTE:
      return [quotePart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.IMAGE:
      return [imagePart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.DATE:
      return [canvas.centered ? stackedDate(canvas, part) : tiledDate(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.STATUS:
      return [statusPart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.LINK:
      return [linkPart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.CALLOUT:
      return [calloutPart(canvas, part)]
    case DASHBOARD_STARTER_PART_KINDS.DIVIDER:
      return [
        {
          kind: DASHBOARD_DESIGN_KINDS.HR,
          id: part.id,
          style: {
            border: 'none',
            borderTop: edgeOf(tokens),
            margin: '8px 0 24px',
            width: DASHBOARD_STARTER_FRAME_WIDTH,
          },
        },
      ]
  }
}

const topRadius = (tokens: DashboardStarterStyleTokens): DashboardDesignStyle =>
  tokens.cardRadius
    ? { borderRadius: `${px(tokens.cardRadius)} ${px(tokens.cardRadius)} 0 0` }
    : {}

const mastheadRows = (
  canvas: DashboardStarterCanvas,
  spec: DashboardStarterSpec,
): DashboardDesignBlock[] => {
  const { tokens } = canvas
  if (!spec.brand) return []
  return [
    {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: 'masthead',
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: 'masthead-col',
          align: alignOf(canvas),
          style: {
            padding: `${px(tokens.mastheadTop)} ${px(tokens.gutter)} ${px(tokens.mastheadBottom)}`,
            textAlign: alignOf(canvas),
            ...(tokens.hero ? { backgroundColor: tokens.hero, ...topRadius(tokens) } : {}),
            ...(tokens.mastheadRule ? { borderBottom: tokens.mastheadRule } : {}),
          },
          children: [
            textBlock('wordmark', spec.brand, {
              color: tokens.brandColor,
              fontFamily: tokens.brandFamily,
              fontSize: px(tokens.brandSize),
              fontWeight: tokens.brandWeight,
              lineHeight: px(tokens.brandSize + 8),
              textAlign: alignOf(canvas),
              margin: '0',
            }),
          ],
        },
      ],
    },
  ]
}

const headlineRow = (
  canvas: DashboardStarterCanvas,
  spec: DashboardStarterSpec,
): DashboardDesignBlock => {
  const { tokens } = canvas
  const top = spec.brand ? tokens.headlineTop : tokens.mastheadTop
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id: 'headline-row',
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: 'headline-col',
        align: alignOf(canvas),
        style: {
          padding: `${px(top)} ${px(tokens.gutter)} ${px(tokens.heroBottom)}`,
          textAlign: alignOf(canvas),
          ...(tokens.hero
            ? { backgroundColor: tokens.hero, ...(spec.brand ? {} : topRadius(tokens)) }
            : {}),
        },
        children: [
          ...(spec.eyebrow
            ? [
                textBlock('eyebrow', spec.eyebrow, {
                  color: tokens.eyebrowColor,
                  fontFamily: tokens.eyebrowFamily,
                  fontSize: px(tokens.eyebrowSize),
                  fontWeight: tokens.eyebrowWeight,
                  lineHeight: px(tokens.eyebrowSize + 6),
                  textAlign: alignOf(canvas),
                  margin: '0 0 10px',
                  ...(tokens.eyebrowItalic ? { fontStyle: 'italic' } : {}),
                }),
              ]
            : []),
          {
            kind: DASHBOARD_DESIGN_KINDS.HEADING,
            id: 'headline',
            as: DASHBOARD_DESIGN_HEADINGS.H1,
            text: spec.headline,
            style: {
              color: tokens.hero ? tokens.heroText : tokens.text,
              fontFamily: tokens.headingFamily,
              fontSize: px(tokens.headingSize),
              fontWeight: tokens.headingWeight,
              letterSpacing: tokens.headingTracking,
              lineHeight: px(tokens.headingLineHeight),
              textAlign: alignOf(canvas),
              margin: '0',
            },
          },
        ],
      },
    ],
  }
}

const footerText = (
  canvas: DashboardStarterCanvas,
  id: string,
  text: string,
  margin: string,
): DashboardDesignBlock =>
  textBlock(id, text, {
    color: canvas.tokens.subtle,
    fontFamily: canvas.tokens.bodyFamily,
    fontSize: DASHBOARD_STARTER_FOOTER_SIZE,
    lineHeight: DASHBOARD_STARTER_FOOTER_LINE_HEIGHT,
    textAlign: alignOf(canvas),
    margin,
  })

const footerLink = (
  canvas: DashboardStarterCanvas,
  id: string,
  link: DashboardStarterLink,
): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.LINK,
  id,
  href: link.href,
  text: link.text,
  style: {
    color: canvas.tokens.subtle,
    display: 'block',
    fontFamily: canvas.tokens.bodyFamily,
    fontSize: DASHBOARD_STARTER_FOOTER_SIZE,
    lineHeight: DASHBOARD_STARTER_FOOTER_LINE_HEIGHT,
    marginTop: '8px',
    textAlign: alignOf(canvas),
    textDecoration: 'underline',
  },
})

const footerBlock = (
  canvas: DashboardStarterCanvas,
  spec: DashboardStarterSpec,
): DashboardDesignBlock => {
  const { tokens } = canvas
  return {
    kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
    id: 'footer',
    style: {
      width: DASHBOARD_STARTER_FRAME_WIDTH,
      maxWidth: DASHBOARD_STARTER_FRAME_MAX_WIDTH,
      ...(tokens.footerInCard
        ? {
            backgroundColor: tokens.card,
            borderCollapse: 'separate',
            ...(tokens.cardRadius
              ? { borderRadius: `0 0 ${px(tokens.cardRadius)} ${px(tokens.cardRadius)}` }
              : {}),
          }
        : {}),
    },
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.ROW,
        id: 'footer-row',
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'footer-col',
            align: alignOf(canvas),
            style: {
              padding: tokens.footerInCard
                ? `24px ${px(tokens.gutter)} 32px`
                : `24px ${px(tokens.gutter)} 0`,
              textAlign: alignOf(canvas),
              ...(tokens.footerInCard ? { borderTop: `1px solid ${tokens.rule}` } : {}),
            },
            children: [
              footerText(canvas, 'footer-note', spec.footer, '0'),
              ...(spec.footerLink ? [footerLink(canvas, 'footer-link', spec.footerLink)] : []),
              ...(spec.audience === DASHBOARD_STARTER_AUDIENCES.MARKETING
                ? [
                    footerText(
                      canvas,
                      'footer-address',
                      DASHBOARD_STARTER_MARKETING_ADDRESS,
                      '8px 0 0',
                    ),
                    footerLink(canvas, 'unsubscribe', {
                      text: DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_TEXT,
                      href: DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_HREF,
                    }),
                  ]
                : []),
            ],
          },
        ],
      },
    ],
  }
}

const cardRadius = (tokens: DashboardStarterStyleTokens): DashboardDesignStyle => {
  if (!tokens.cardRadius) return {}
  return tokens.footerInCard ? topRadius(tokens) : { borderRadius: px(tokens.cardRadius) }
}

const cardStyle = (tokens: DashboardStarterStyleTokens): DashboardDesignStyle => ({
  width: DASHBOARD_STARTER_FRAME_WIDTH,
  maxWidth: DASHBOARD_STARTER_FRAME_MAX_WIDTH,
  backgroundColor: tokens.hero || tokens.card,
  borderCollapse: 'separate',
  ...(tokens.cardBorder ? { border: tokens.cardBorder } : {}),
  ...cardRadius(tokens),
})

export const starterDrawing = (
  spec: DashboardStarterSpec,
  tokens: DashboardStarterStyleTokens,
): DashboardDesign => {
  const canvas: DashboardStarterCanvas = {
    tokens,
    centered: spec.layout === DASHBOARD_STARTER_LAYOUTS.CENTERED,
  }
  return {
    preview: spec.preview,
    style: {
      backgroundColor: tokens.page,
      padding: tokens.pagePadding,
      color: tokens.body,
      fontFamily: tokens.bodyFamily,
      fontSize: px(tokens.bodySize),
      lineHeight: px(tokens.bodyLineHeight),
    },
    body: [
      {
        kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
        id: 'card',
        style: cardStyle(tokens),
        children: [
          ...mastheadRows(canvas, spec),
          headlineRow(canvas, spec),
          {
            kind: DASHBOARD_DESIGN_KINDS.ROW,
            id: 'content',
            children: [
              {
                kind: DASHBOARD_DESIGN_KINDS.COLUMN,
                id: 'content-col',
                align: alignOf(canvas),
                style: {
                  padding: `${px(tokens.contentTop)} ${px(tokens.gutter)} ${px(tokens.contentBottom)}`,
                  textAlign: alignOf(canvas),
                  ...(tokens.hero ? { backgroundColor: tokens.card } : {}),
                },
                children: spec.parts.flatMap((part) => partBlocks(canvas, part)),
              },
            ],
          },
        ],
      },
      footerBlock(canvas, spec),
    ],
  }
}

const edgeColour = (border: string | number | undefined): string | null =>
  typeof border === 'string' ? (DASHBOARD_STARTER_BORDER_COLOUR.exec(border)?.[1] ?? null) : null

const nightLook = (day: DashboardDesignStyle, night: DashboardDesignStyle): DashboardDesignStyle => {
  const [edge] = DASHBOARD_STARTER_BORDER_SIDES.flatMap((side) => {
    const colour = day[side] === undefined ? null : edgeColour(night[side])
    return colour === null ? [] : [colour]
  })
  return {
    ...(day.color === undefined || night.color === undefined ? {} : { color: night.color }),
    ...(day.backgroundColor === undefined || night.backgroundColor === undefined
      ? {}
      : { backgroundColor: night.backgroundColor }),
    ...(edge === undefined ? {} : { borderColor: edge }),
  }
}

export const starterNightTokens = (style: DashboardStarterStyle): DashboardStarterStyleTokens => ({
  ...DASHBOARD_STARTER_STYLE_TOKENS[style],
  ...DASHBOARD_STARTER_STYLE_DARK[style],
})

const withNight = (
  day: DashboardDesignBlock[],
  night: DashboardDesignBlock[],
): DashboardDesignBlock[] =>
  day.map((block, index): DashboardDesignBlock => {
    const twin = night[index]
    const dark = nightLook(block.style ?? {}, twin?.style ?? {})
    return {
      ...block,
      ...(Object.keys(dark).length === 0 ? {} : { dark }),
      ...(block.children ? { children: withNight(block.children, twin?.children ?? []) } : {}),
    }
  })

export const starterDesign = (
  spec: DashboardStarterSpec,
  style: DashboardStarterStyle,
): DashboardDesign => {
  const day = starterDrawing(spec, DASHBOARD_STARTER_STYLE_TOKENS[style])
  const night = starterDrawing(spec, starterNightTokens(style))
  return {
    preview: day.preview,
    style: day.style,
    dark: nightLook(day.style ?? {}, night.style ?? {}),
    body: withNight(day.body, night.body),
  }
}
