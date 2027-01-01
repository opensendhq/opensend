import type { BounceSources } from '@/types/interfaces/bounce-codes'

export const BOUNCE_SOURCES: BounceSources = {
  AMAZON_SMTP: {
    name: 'SMTP response codes returned by Amazon SES',
    by: 'Amazon Web Services',
    to: 'https://docs.aws.amazon.com/ses/latest/dg/troubleshoot-smtp.html',
  },
  AMAZON_ERRORS: {
    name: 'Amazon SES email sending errors',
    by: 'Amazon Web Services',
    to: 'https://docs.aws.amazon.com/ses/latest/dg/troubleshoot-error-messages.html',
  },
  GOOGLE_LIST: {
    name: 'Gmail SMTP errors and codes',
    by: 'Google Workspace',
    to: 'https://knowledge.workspace.google.com/admin/support/troubleshooting/gmail-smtp-errors-and-codes',
  },
  GOOGLE_GUIDELINES: {
    name: 'Email sender guidelines',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/81126',
  },
  GOOGLE_FAQ: {
    name: 'Email sender guidelines FAQ',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/14229414',
  },
  GOOGLE_BLOCKS: {
    name: 'Learn how Gmail blocks your messages',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/188131',
  },
  GOOGLE_NOT_AUTHORIZED: {
    name: 'The IP you are using to send email is not authorized',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/10336',
  },
  GOOGLE_DMARC: {
    name: 'Control unauthenticated mail from your domain',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/2451690',
  },
  GOOGLE_BOUNCED: {
    name: 'Fix bounced or rejected emails',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/6596',
  },
  GOOGLE_LIMITS: {
    name: 'Limits for sending and getting mail',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/22839',
  },
  GOOGLE_ATTACHMENTS: {
    name: 'Send attachments with your Gmail message',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/6584',
  },
  GOOGLE_RECEIVING: {
    name: 'Gmail receiving limits in Google Workspace',
    by: 'Google Workspace',
    to: 'https://knowledge.workspace.google.com/admin/gmail/gmail-receiving-limits-in-google-workspace',
  },
  GOOGLE_BLOCKED_FILES: {
    name: 'File types blocked in Gmail',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/6590',
  },
  GOOGLE_FORWARDING: {
    name: 'Best practices for forwarding email to Gmail',
    by: 'Gmail Help',
    to: 'https://support.google.com/mail/answer/175365',
  },
  GOOGLE_RELAY_ERRORS: {
    name: 'SMTP relay service error messages',
    by: 'Google Workspace',
    to: 'https://knowledge.workspace.google.com/admin/gmail/advanced/smtp-relay-service-error-messages',
  },
  GOOGLE_APP_PASSWORDS: {
    name: 'Sign in with app passwords',
    by: 'Google Account Help',
    to: 'https://support.google.com/accounts/answer/185833',
  },
  GOOGLE_DEVICES: {
    name: 'Send email from a printer, scanner, or app',
    by: 'Google Workspace',
    to: 'https://knowledge.workspace.google.com/admin/gmail/send-email-from-a-printer-scanner-or-app',
  },
  GOOGLE_STORAGE: {
    name: 'Manage your storage in Drive, Gmail and Photos',
    by: 'Google',
    to: 'https://support.google.com/drive/answer/6374270',
  },
  MICROSOFT_RULES: {
    name: 'Mail flow rule actions in Exchange Online',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/exchange/security-and-compliance/mail-flow-rules/mail-flow-rule-actions',
  },
  MICROSOFT_LIST: {
    name: 'Email nondelivery reports and SMTP errors in Exchange Online',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/non-delivery-reports-in-exchange-online',
  },
  MICROSOFT_5_0_350: {
    name: 'Fix NDR error 550 5.0.350',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-0-350-in-exchange-online',
  },
  MICROSOFT_5_1_1: {
    name: 'Fix NDR 550 5.1.1 to 5.1.20',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-1-1-through-5-1-20-in-exchange-online',
  },
  MICROSOFT_5_1_8: {
    name: 'Fix NDR error 550 5.1.8',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-1-8',
  },
  MICROSOFT_5_1_10: {
    name: 'Fix NDR error 550 5.1.10',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-1-10-in-exchange-online',
  },
  MICROSOFT_5_4_1: {
    name: 'Fix NDR error 550 5.4.1',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-4-1',
  },
  MICROSOFT_EDGE_BLOCKING: {
    name: 'Use Directory-Based Edge Blocking',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/exchange/mail-flow-best-practices/use-directory-based-edge-blocking',
  },
  MICROSOFT_5_4_14: {
    name: 'Fix NDR error 5.4.6 or 5.4.14',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-4-6-through-5-4-20-in-exchange-online',
  },
  MICROSOFT_HOPS: {
    name: '554 5.4.14 Hop Count exceeded',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/administration/hop-count-exceeded-ndr',
  },
  MICROSOFT_4_4_7: {
    name: 'Fix NDR error 550 4.4.7',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-4-4-7-in-exchange-online',
  },
  MICROSOFT_4_7_500: {
    name: 'Fix NDR error 451 4.7.500-699',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-451-4-7-500-699-asxxx-in-exchange-online',
  },
  MICROSOFT_5_2_2: {
    name: 'NDR error 554 5.2.2 mailbox full',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/cannot-send-mail-mepf',
  },
  MICROSOFT_QUOTA: {
    name: "Fix error: sender's submission quota exceeded",
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-for-submission-quota-exceeded-in-exchange-online',
  },
  MICROSOFT_5_7_1: {
    name: 'Fix NDR error 550 5.7.1',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-550-5-7-1-in-exchange-online',
  },
  MICROSOFT_5_7_23: {
    name: 'Fix NDR error 5.7.23',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-7-23-in-exchange-online',
  },
  MICROSOFT_5_7_57: {
    name: 'Fix NDR error 5.7.57',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-7-57-in-exchange-online',
  },
  MICROSOFT_5_7_64: {
    name: 'Fix NDR error 5.7.64',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-7-64-in-exchange-online',
  },
  MICROSOFT_5_7_133: {
    name: 'Fix NDR error 5.7.133',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-7-133-in-exchange-online',
  },
  MICROSOFT_5_7_134: {
    name: 'Fix NDR error 5.7.134',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-code-5-7-134-in-exchange-online',
  },
  MICROSOFT_5_7_367: {
    name: '5.7.367: relay pool issues in downstream gateways',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/forwarded-message-rejected-5-7-367-ndr',
  },
  MICROSOFT_5_7_708: {
    name: 'Fix NDR error codes 550 5.7.703, 5.7.705, 5.7.708 and 5.7.750',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/fix-error-codes-550-5-7-703-550-5-7-705-550-5-7-708-550-5-7-750',
  },
  MICROSOFT_DELIST: {
    name: 'Remove yourself from the blocked senders list',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/defender-office-365/external-senders-use-the-delist-portal-to-unblock-yourself',
  },
  MICROSOFT_DEVICES: {
    name: 'Fix issues with printers, scanners and apps that send email',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/fix-issues-with-printers-scanners-and-lob-applications-that-send-email-using-off',
  },
  MICROSOFT_SMTP_AUTH: {
    name: 'Enable or disable SMTP AUTH in Exchange Online',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission',
  },
  MICROSOFT_BASIC_AUTH: {
    name: 'Exchange Online to retire Basic auth for Client Submission',
    by: 'Microsoft Community Hub',
    to: 'https://techcommunity.microsoft.com/blog/exchange/exchange-online-to-retire-basic-auth-for-client-submission-smtp-auth/4114750',
  },
  MICROSOFT_BASIC_AUTH_DATES: {
    name: 'SMTP AUTH Basic Authentication deprecation timeline',
    by: 'Microsoft Community Hub',
    to: 'https://techcommunity.microsoft.com/blog/exchange/exchange-online-smtp-auth-basic-authentication-deprecation-timeline/4489835',
  },
  MICROSOFT_BASIC_AUTH_REMINDER: {
    name: 'Reminder: SMTP AUTH Basic Authentication will be disabled by default soon',
    by: 'Microsoft Community Hub',
    to: 'https://techcommunity.microsoft.com/blog/exchange/reminder-smtp-auth-basic-authentication-will-be-disabled-by-default-soon/4583078',
  },
  MICROSOFT_SIGN_IN_REPORT: {
    name: 'SMTP server authentication error',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/5429662/smtp-server-authentication-error',
  },
  MICROSOFT_FORWARDING: {
    name: 'Control automatic external email forwarding',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding',
  },
  MICROSOFT_LIMITS: {
    name: 'Exchange Online limits',
    by: 'Microsoft Learn',
    to: 'https://learn.microsoft.com/en-us/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits',
  },
  MICROSOFT_SPAM_REPORT: {
    name: '550 5.7.350 Remote server returned message detected as spam',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/4645647/550-5-7-350-remote-server-returned-message-detecte',
  },
  MICROSOFT_GMAIL_REPORT: {
    name: 'All emails to Google accounts being blocked',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/5919840/all-emails-to-google-accounts-being-blocked-how-do',
  },
  OUTLOOK_5_7_515: {
    name: 'Fix NDR error 550 5.7.515 in Outlook.com',
    by: 'Microsoft Support',
    to: 'https://support.microsoft.com/en-us/outlook/fix-ndr-error-550-5-7-515-in-outlook-com',
  },
  OUTLOOK_BULK: {
    name: "Outlook's new requirements for high-volume senders",
    by: 'Microsoft Community Hub',
    to: 'https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730',
  },
  OUTLOOK_5_7_515_REPORT: {
    name: 'Outlook.com rejecting legitimate mail: 550 5.7.515',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/5837977/outlook-com-rejecting-legitimate-mail-550-5-7-515',
  },
  OUTLOOK_TROUBLESHOOTING: {
    name: 'Troubleshooting',
    by: 'Outlook.com Postmaster',
    to: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Troubleshooting',
  },
  OUTLOOK_POLICIES: {
    name: 'Policies',
    by: 'Outlook.com Postmaster',
    to: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Policies',
  },
  OUTLOOK_STORAGE: {
    name: 'Storage limits in Outlook.com',
    by: 'Microsoft Support',
    to: 'https://support.microsoft.com/en-us/outlook/storage-limits-in-outlook-com',
  },
  OUTLOOK_BLOCK_REPORT: {
    name: 'S3150 Blocklist',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/4709421/s3150-blocklist',
  },
  OUTLOOK_SPAM_REPORT: {
    name: '550 5.7.520 Message blocked because it contains content identified as spam',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/1205224/message-identified-as-spam-remote-server-returned',
  },
  HETZNER: {
    name: 'Microsoft Blacklist',
    by: 'Hetzner Docs',
    to: 'https://docs.hetzner.com/robot/dedicated-server/troubleshooting/microsoft-blacklist/',
  },
  YAHOO_LIST: {
    name: 'SMTP Error Codes',
    by: 'Yahoo Sender Hub',
    to: 'https://senders.yahooinc.com/smtp-error-codes/',
  },
  YAHOO_FAQ: {
    name: 'FAQs',
    by: 'Yahoo Sender Hub',
    to: 'https://senders.yahooinc.com/faqs/',
  },
  YAHOO_BEST: {
    name: 'Sender Requirements and Recommendations',
    by: 'Yahoo Sender Hub',
    to: 'https://senders.yahooinc.com/best-practices/',
  },
  YAHOO_5_7_9: {
    name: '554 5.7.9 Message not accepted for policy reasons',
    by: 'Yahoo Help',
    to: 'https://help.yahoo.com/kb/SLN36434.html',
  },
  SENDGRID_YAHOO: {
    name: 'Improving email delivery to Yahoo-related recipients',
    by: 'Twilio SendGrid',
    to: 'https://support.sendgrid.com/hc/en-us/articles/40452845387931-Improving-email-delivery-to-Yahoo-related-recipients',
  },
  APPLE: {
    name: 'Postmaster information for iCloud Mail',
    by: 'Apple Support',
    to: 'https://support.apple.com/en-us/102322',
  },
  APPLE_REPORT: {
    name: 'My Outlook emails to my Apple email are blocked by Apple',
    by: 'a question at Microsoft Q&A',
    to: 'https://learn.microsoft.com/en-us/answers/questions/5839868/my-outlook-emails-to-my-apple-email-are-blocked-by',
  },
  XFINITY: {
    name: 'Troubleshoot Comcast.net email error codes',
    by: 'Xfinity Support',
    to: 'https://www.xfinity.com/support/articles/email-errors',
  },
  GMX: {
    name: 'Error messages',
    by: 'GMX Postmaster',
    to: 'https://postmaster.gmx.net/en/error-messages',
  },
  IONOS: {
    name: 'SMTP error messages of the IONOS mail servers',
    by: 'IONOS Help',
    to: 'https://www.ionos.com/help/email/postmaster/smtp-error-messages-of-the-ionos-mail-servers/',
  },
  T_ONLINE: {
    name: 't-online.de Postmaster',
    by: 'Deutsche Telekom',
    to: 'https://postmaster.t-online.de/index.en.html',
  },
  SPAMHAUS_CODES: {
    name: 'How you can use the free Spamhaus Blocklists',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/faqs/dnsbl-usage/',
  },
  SPAMHAUS_MIRRORS: {
    name: 'Check your return codes now',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/resource-hub/dnsbl/using-our-public-mirrors-check-your-return-codes-now/',
  },
  SPAMHAUS_PBL: {
    name: 'Policy Blocklist (PBL)',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/blocklists/policy-blocklist/',
  },
  SPAMHAUS_CSS: {
    name: 'Combined Spam Sources (CSS)',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/blocklists/combined-spam-sources/',
  },
  SPAMHAUS_SBL: {
    name: 'Spamhaus Blocklist (SBL)',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/blocklists/spamhaus-blocklist/',
  },
  SPAMHAUS_XBL: {
    name: 'Exploits Blocklist (XBL)',
    by: 'Spamhaus',
    to: 'https://www.spamhaus.org/blocklists/exploits-blocklist/',
  },
  POSTFIX_DOMAINS: {
    name: 'Hosting domains with Postfix',
    by: 'Postfix',
    to: 'https://www.postfix.org/VIRTUAL_README.html',
  },
  POSTFIX_QUEUE: {
    name: 'The postqueue command',
    by: 'Postfix',
    to: 'https://www.postfix.org/postqueue.1.html',
  },
  POSTFIX_PARAMETERS: {
    name: 'Postfix configuration parameters',
    by: 'Postfix',
    to: 'https://www.postfix.org/postconf.5.html',
  },
  POSTFIX_CHECKS: {
    name: 'smtpd_check.c, the checks and their replies',
    by: 'the source code of Postfix',
    to: 'https://github.com/vdukhovni/postfix/blob/master/postfix/src/smtpd/smtpd_check.c',
  },
  POSTFIX_SIGN_IN: {
    name: 'smtpd_sasl_glue.c, the replies to a sign-in',
    by: 'the source code of Postfix',
    to: 'https://github.com/vdukhovni/postfix/blob/master/postfix/src/smtpd/smtpd_sasl_glue.c',
  },
  FORTINET_5_7_26: {
    name: 'Your email has been blocked because the sender is unauthenticated',
    by: 'a log line in the Fortinet Community',
    to: 'https://community.fortinet.com/fortimail-26/troubleshooting-tip-how-to-resolve-when-gmail-responds-your-email-has-been-blocked-because-the-sender-is-unauthenticated-550-5-7-26-gmail-requi-pport-google-com-mail-answer-81126-202825',
  },
  FORTINET_5_7_57: {
    name: 'Client was not authenticated to send anonymous mail',
    by: 'a log line in the Fortinet Community',
    to: 'https://community.fortinet.com/fortimail-26/troubleshooting-tip-fortimail-smtp-error-530-5-7-5-client-was-not-authenticated-to-send-anonymous-mail-207091',
  },
  SURBL: {
    name: 'What the SURBL lists hold',
    by: 'SURBL',
    to: 'https://surbl.org/',
  },
  AXWAY_GREYLISTING: {
    name: '451 4.7.1 Greylisting in action',
    by: 'the Axway knowledge base',
    to: 'https://support.axway.com/kb/158706/language/en',
  },
  ESET_GREYLISTING: {
    name: 'Greylisting in ESET Mail Security',
    by: 'ESET',
    to: 'https://help.eset.com/emsl/10.0/en-US/idh_config_mailserver_greylisting.html',
  },
  POSTGREY: {
    name: 'Postgrey Help',
    by: 'Postgrey',
    to: 'https://postgrey.schweikert.ch/help/example.com.html',
  },
  CPANEL_GREYLISTING: {
    name: 'Greylisting',
    by: 'cPanel',
    to: 'https://docs.cpanel.net/whm/email/greylisting/',
  },
  DOVECOT_QUOTA: {
    name: 'quota-settings.c, the text for a full mailbox',
    by: 'the source code of Dovecot',
    to: 'https://github.com/dovecot/core/blob/main/src/plugins/quota/quota-settings.c',
  },
  IANA_CODES: {
    name: 'Enhanced status codes registry',
    by: 'IANA',
    to: 'https://www.iana.org/assignments/smtp-enhanced-status-codes',
  },
  RFC_2308: {
    name: 'RFC 2308, section 5',
    by: 'how long a missing record is remembered',
    to: 'https://www.rfc-editor.org/rfc/rfc2308.html#section-5',
  },
  RFC_3463: {
    name: 'RFC 3463, section 2',
    by: 'how an enhanced status code is built',
    to: 'https://www.rfc-editor.org/rfc/rfc3463.html#section-2',
  },
  RFC_4954: {
    name: 'RFC 4954, section 6',
    by: 'the replies to a sign-in',
    to: 'https://www.rfc-editor.org/rfc/rfc4954.html#section-6',
  },
  RFC_5321_REPLIES: {
    name: 'RFC 5321, section 4.2.1',
    by: 'what 4xx and 5xx mean',
    to: 'https://www.rfc-editor.org/rfc/rfc5321.html#section-4.2.1',
  },
  RFC_5321_CODES: {
    name: 'RFC 5321, section 4.2.3',
    by: 'the text that belongs to each reply code',
    to: 'https://www.rfc-editor.org/rfc/rfc5321.html#section-4.2.3',
  },
  RFC_5321_RETRIES: {
    name: 'RFC 5321, section 4.5.4.1',
    by: 'how a mail server tries again',
    to: 'https://www.rfc-editor.org/rfc/rfc5321.html#section-4.5.4.1',
  },
  RFC_5321_LOOPS: {
    name: 'RFC 5321, section 6.3',
    by: 'how a loop is noticed',
    to: 'https://www.rfc-editor.org/rfc/rfc5321.html#section-6.3',
  },
  RFC_5321_MX: {
    name: 'RFC 5321, section 5.1',
    by: 'how a mail server finds the next one',
    to: 'https://www.rfc-editor.org/rfc/rfc5321.html#section-5.1',
  },
  RFC_5322: {
    name: 'RFC 5322, section 3.6',
    by: 'which header fields a message may have',
    to: 'https://www.rfc-editor.org/rfc/rfc5322.html#section-3.6',
  },
  RFC_6647: {
    name: 'RFC 6647, section 5',
    by: 'greylisting',
    to: 'https://www.rfc-editor.org/rfc/rfc6647.html#section-5',
  },
  RFC_7208_ONE: {
    name: 'RFC 7208, section 3.2',
    by: 'one SPF record for a name',
    to: 'https://www.rfc-editor.org/rfc/rfc7208.html#section-3.2',
  },
  RFC_7208_LIMIT: {
    name: 'RFC 7208, section 4.6.4',
    by: 'the limit of ten SPF lookups',
    to: 'https://www.rfc-editor.org/rfc/rfc7208.html#section-4.6.4',
  },
  RFC_7505: {
    name: 'RFC 7505, section 4',
    by: 'the null MX record',
    to: 'https://www.rfc-editor.org/rfc/rfc7505.html#section-4',
  },
  RFC_9989: {
    name: 'RFC 9989, section 4.7',
    by: 'the DMARC record',
    to: 'https://www.rfc-editor.org/rfc/rfc9989.html#section-4.7',
  },
  RFC_9989_ALIGNED: {
    name: 'RFC 9989, section 4.4',
    by: 'when SPF and DKIM count for DMARC',
    to: 'https://www.rfc-editor.org/rfc/rfc9989.html#section-4.4',
  },
  RFC_9989_REJECT: {
    name: 'RFC 9989, section 7.4',
    by: 'who should not publish p=reject',
    to: 'https://www.rfc-editor.org/rfc/rfc9989.html#section-7.4',
  },
}
