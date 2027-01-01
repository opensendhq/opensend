export const BOUNCE_EXAMPLE_GMAIL: string = `This is the mail system at host mail.example.com.

I'm sorry to have to inform you that your message could not
be delivered to one or more recipients. It's attached below.

<grace@example.org>: host gmail-smtp-in.l.google.com[192.0.2.26] said:
    550-5.7.26 Your email has been blocked because the sender is unauthenticated.
    550-5.7.26 Gmail requires all senders to authenticate with either SPF or DKIM.
    550-5.7.26
    550-5.7.26  Authentication results:
    550-5.7.26  DKIM = did not pass
    550-5.7.26  SPF [example.com] with ip: [192.0.2.10] = did not pass
    550-5.7.26
    550-5.7.26  For instructions on setting up authentication, go to
    550 5.7.26  https://support.google.com/mail/answer/81126#authentication
    (in reply to end of DATA command)

Reporting-MTA: dns; mail.example.com
Final-Recipient: rfc822; grace@example.org
Action: failed
Status: 5.7.26
Remote-MTA: dns; gmail-smtp-in.l.google.com`

export const BOUNCE_EXAMPLE_MICROSOFT: string = `Delivery has failed to these recipients or groups:

grace@example.net

Diagnostic information for administrators:

Generating server: mail-01.prod.outlook.com

grace@example.net
Remote Server returned '550 5.1.10 RESOLVER.ADR.RecipientNotFound; Recipient not found'

Original message headers:`

export const BOUNCE_EXAMPLE_LOG: string =
  'Jan  1 09:14:07 mail postfix/smtp[20417]: 4F1C2A0B3D: to=<alan@example.net>, relay=mta7.am0.yahoodns.net[192.0.2.46]:25, delay=2.1, dsn=4.7.0, status=deferred (host mta7.am0.yahoodns.net[192.0.2.46] refused to talk to me: 421 4.7.0 [TSS04] Messages from 192.0.2.10 temporarily deferred due to unexpected volume or user complaints)'
