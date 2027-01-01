import { SiteToolReference } from '@/components/site/site-tool-reference'
import {
  SITE_TOOL_DMARC_REPORTS_RFC_URL,
  siteToolDmarcFieldsHead,
  siteToolDmarcFieldsRows,
  siteToolDmarcFormsHead,
  siteToolDmarcFormsRows,
} from '@/constants/site-tool-dmarc-report-reference'
import { ArrowsLeftRight, BookOpenText } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function DmarcReportViewerReference() {
  return (
    <>
      <SiteToolReference
        code
        icon={BookOpenText}
        label={m['site.tools.dmarcReportViewer.fieldsTag']()}
        lead={m['site.tools.dmarcReportViewer.fieldsLead']()}
        rest={m['site.tools.dmarcReportViewer.fieldsRest']()}
        table={m['site.tools.dmarcReportViewer.fieldsLabel']()}
        head={siteToolDmarcFieldsHead()}
        rows={siteToolDmarcFieldsRows()}
      />
      <SiteToolReference
        icon={ArrowsLeftRight}
        label={m['site.tools.dmarcReportViewer.formsTag']()}
        lead={m['site.tools.dmarcReportViewer.formsLead']()}
        rest={m['site.tools.dmarcReportViewer.formsRest']()}
        source={{
          to: SITE_TOOL_DMARC_REPORTS_RFC_URL,
          label: m['site.tools.dmarcReportViewer.formsSource'](),
        }}
        table={m['site.tools.dmarcReportViewer.formsLabel']()}
        head={siteToolDmarcFormsHead()}
        rows={siteToolDmarcFormsRows()}
      />
    </>
  )
}
