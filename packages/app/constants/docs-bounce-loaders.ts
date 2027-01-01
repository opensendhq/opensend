import { DOCS_BOUNCE_HEADS, DOCS_BOUNCE_HUB } from '@/constants/docs-bounce-heads'
import type { DocsPageLoader } from '@/types/types/docs'

export const DOCS_BOUNCE_LOADERS: Record<string, DocsPageLoader> = {
  [DOCS_BOUNCE_HUB.slug]: () =>
    import('@/constants/docs-pages-bounces').then((file) => file.DOCS_PAGE_BOUNCES),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-26'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-26').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_26,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-1-gmail'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-1-gmail').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_1_GMAIL,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-25'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-25').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_25,
    ),
  [DOCS_BOUNCE_HEADS['smtp-421-4-7-28'].slug]: () =>
    import('@/constants/docs-bounce-smtp-421-4-7-28').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_421_4_7_28,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-27'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-27').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_27,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-1-microsoft'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-1-microsoft').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_1_MICROSOFT,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-515'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-515').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_515,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-509'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-509').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_509,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-606'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-606').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_606,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-s3140'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-s3140').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_S3140,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-4-1'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-4-1').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_4_1,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-1-10'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-1-10').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_1_10,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-350'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-350').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_350,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-7-708'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-7-708').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_7_708,
    ),
  [DOCS_BOUNCE_HEADS['smtp-530-5-7-57'].slug]: () =>
    import('@/constants/docs-bounce-smtp-530-5-7-57').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_530_5_7_57,
    ),
  [DOCS_BOUNCE_HEADS['smtp-421-4-7-0-tss04'].slug]: () =>
    import('@/constants/docs-bounce-smtp-421-4-7-0-tss04').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_421_4_7_0_TSS04,
    ),
  [DOCS_BOUNCE_HEADS['smtp-554-5-7-9'].slug]: () =>
    import('@/constants/docs-bounce-smtp-554-5-7-9').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_554_5_7_9,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-5-1-1'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-5-1-1').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_5_1_1,
    ),
  [DOCS_BOUNCE_HEADS['smtp-552-5-2-2'].slug]: () =>
    import('@/constants/docs-bounce-smtp-552-5-2-2').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_552_5_2_2,
    ),
  [DOCS_BOUNCE_HEADS['smtp-451-4-7-1'].slug]: () =>
    import('@/constants/docs-bounce-smtp-451-4-7-1').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_451_4_7_1,
    ),
  [DOCS_BOUNCE_HEADS['smtp-554-5-7-1-blocked'].slug]: () =>
    import('@/constants/docs-bounce-smtp-554-5-7-1-blocked').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_554_5_7_1_BLOCKED,
    ),
  [DOCS_BOUNCE_HEADS['smtp-554-5-7-1-relay'].slug]: () =>
    import('@/constants/docs-bounce-smtp-554-5-7-1-relay').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_554_5_7_1_RELAY,
    ),
  [DOCS_BOUNCE_HEADS['smtp-535-5-7-8'].slug]: () =>
    import('@/constants/docs-bounce-smtp-535-5-7-8').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_535_5_7_8,
    ),
  [DOCS_BOUNCE_HEADS['smtp-552-5-3-4'].slug]: () =>
    import('@/constants/docs-bounce-smtp-552-5-3-4').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_552_5_3_4,
    ),
  [DOCS_BOUNCE_HEADS['smtp-554-5-4-14'].slug]: () =>
    import('@/constants/docs-bounce-smtp-554-5-4-14').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_554_5_4_14,
    ),
  [DOCS_BOUNCE_HEADS['smtp-550-4-4-7'].slug]: () =>
    import('@/constants/docs-bounce-smtp-550-4-4-7').then(
      (file) => file.DOCS_PAGE_BOUNCE_SMTP_550_4_4_7,
    ),
}
