import { EMAIL_TESTS_URL, EMAIL_TEST_PATH } from '@/constants/html-email-support'
import { dashboardDay } from '@/lib/dashboard-format'
import type { HtmlCheckerTestedProps } from '@/types/interfaces/site-tool-html-email-checker'

export function HtmlEmailCheckerTested({ id, day }: HtmlCheckerTestedProps) {
  return (
    <a
      href={`${EMAIL_TESTS_URL}/${EMAIL_TEST_PATH}/${id}/`}
      target="_blank"
      rel="noreferrer"
      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring whitespace-nowrap rounded-sm underline underline-offset-2 outline-none transition-hover focus-visible:ring-2"
    >
      {dashboardDay(day)}
    </a>
  )
}
