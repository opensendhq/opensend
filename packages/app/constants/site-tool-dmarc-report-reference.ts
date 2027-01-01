import { m } from '@repo/messages/paraglide/messages'

export const siteToolDmarcFieldsHead = (): string[] => [
  m['site.tools.dmarcReportViewer.fieldsField'](),
  m['site.tools.dmarcReportViewer.fieldsMeaning'](),
]

export const siteToolDmarcFieldsRows = (): string[][] => [
  ['org_name', m['site.tools.dmarcReportViewer.fields.org']()],
  ['date_range', m['site.tools.dmarcReportViewer.fields.range']()],
  ['policy_published', m['site.tools.dmarcReportViewer.fields.published']()],
  ['source_ip', m['site.tools.dmarcReportViewer.fields.address']()],
  ['count', m['site.tools.dmarcReportViewer.fields.count']()],
  ['policy_evaluated: disposition', m['site.tools.dmarcReportViewer.fields.disposition']()],
  ['policy_evaluated: dkim, spf', m['site.tools.dmarcReportViewer.fields.evaluated']()],
  ['policy_evaluated: reason', m['site.tools.dmarcReportViewer.fields.reason']()],
  ['identifiers: header_from', m['site.tools.dmarcReportViewer.fields.headerFrom']()],
  ['identifiers: envelope_from', m['site.tools.dmarcReportViewer.fields.envelopeFrom']()],
  ['auth_results', m['site.tools.dmarcReportViewer.fields.results']()],
]

export const siteToolDmarcFormsHead = (): string[] => [
  m['site.tools.dmarcReportViewer.formsPart'](),
  m['site.tools.dmarcReportViewer.formsOld'](),
  m['site.tools.dmarcReportViewer.formsNew'](),
]

export const siteToolDmarcFormsRows = (): string[][] => [
  [
    m['site.tools.dmarcReportViewer.forms.space'](),
    m['site.tools.dmarcReportViewer.forms.spaceOld'](),
    'urn:ietf:params:xml:ns:dmarc-2.0',
  ],
  [
    m['site.tools.dmarcReportViewer.forms.percent'](),
    m['site.tools.dmarcReportViewer.forms.percentOld'](),
    m['site.tools.dmarcReportViewer.forms.percentNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.testing'](),
    m['site.tools.dmarcReportViewer.forms.testingOld'](),
    m['site.tools.dmarcReportViewer.forms.testingNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.missing'](),
    m['site.tools.dmarcReportViewer.forms.missingOld'](),
    m['site.tools.dmarcReportViewer.forms.missingNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.discovery'](),
    m['site.tools.dmarcReportViewer.forms.discoveryOld'](),
    m['site.tools.dmarcReportViewer.forms.discoveryNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.selector'](),
    m['site.tools.dmarcReportViewer.forms.selectorOld'](),
    m['site.tools.dmarcReportViewer.forms.selectorNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.disposition'](),
    m['site.tools.dmarcReportViewer.forms.dispositionOld'](),
    m['site.tools.dmarcReportViewer.forms.dispositionNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.reasons'](),
    m['site.tools.dmarcReportViewer.forms.reasonsOld'](),
    m['site.tools.dmarcReportViewer.forms.reasonsNew'](),
  ],
  [
    m['site.tools.dmarcReportViewer.forms.extensions'](),
    m['site.tools.dmarcReportViewer.forms.extensionsOld'](),
    m['site.tools.dmarcReportViewer.forms.extensionsNew'](),
  ],
]

export const SITE_TOOL_DMARC_REPORTS_RFC_URL: string =
  'https://www.rfc-editor.org/rfc/rfc9990.html'
