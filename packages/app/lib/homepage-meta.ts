import { HOMEPAGE_META } from '@/constants/homepage'
import { homepageQuestionGroups } from '@/lib/homepage-questions'
import { siteQuestions, siteSoftware } from '@/lib/site-data'
import { withShareMeta } from '@/lib/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { MetaDescriptor } from 'react-router'

export const homepageMeta = (): MetaDescriptor[] =>
  withShareMeta(APP_PATHS.HOME, HOMEPAGE_META(), {
    data: [
      siteSoftware(m['homepage.meta.description']({ product: PRODUCT_NAME })),
      siteQuestions(
        APP_PATHS.HOME,
        homepageQuestionGroups().flatMap((group) => group.items),
      ),
    ],
  })
