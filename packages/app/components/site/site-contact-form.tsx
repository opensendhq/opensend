import {
  SITE_CONTACT_LABEL_CLASS,
  SITE_CONTACT_MAIL_SCHEME,
  SITE_CONTACT_MESSAGE_ROWS,
  SITE_CONTACT_NOTE_CLASS,
  SITE_CONTACT_SEND_KEYS,
  SITE_CONTACT_TOPICS,
  SITE_CONTACT_TRAP_CLASS,
  SITE_CONTACT_TRAP_NAME,
} from '@/constants/site-contact-form'
import { SITE_CONTACT_FORM_ID } from '@/constants/site-contact-path'
import {
  DASHBOARD_SUPPORT_EMAIL_MAX,
  DASHBOARD_SUPPORT_MESSAGE_MAX,
  DASHBOARD_SUPPORT_NAME_MAX,
} from '@repo/api/constants/dashboard-support'
import { EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import type { SiteContactFormProps } from '@/types/interfaces/site-contact-form'
import { EnvelopeSimple, PaperPlaneTilt } from '@phosphor-icons/react'
import { SiteContactSent } from '@/components/site/site-contact-sent'
import { SiteContactOff } from '@/components/site/site-contact-off'
import { SiteCardHead } from '@/components/site/site-card-head'
import { useSiteContactForm } from '@/hooks/use-site-contact-form'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { ChoiceChips } from '@repo/ui/components/choice-chips'
import { Field, FieldError } from '@repo/ui/components/field'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { BotCheck } from '@repo/ui/components/bot-check'
import { SITE_MARKDOWN_SKIP } from '@/constants/scripts'
import { Textarea } from '@repo/ui/components/textarea'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { cn } from '@repo/ui/lib/utils'
import { useId } from 'react'

export function SiteContactForm({ className }: SiteContactFormProps) {
  const form = useSiteContactForm()
  const id = useId()
  const covered = Boolean(form.sentTo)
  const still = form.busy || form.closed
  const topics = SITE_CONTACT_TOPICS.map((topic) => ({
    value: topic.value,
    label: topic.label(),
    icon: topic.icon,
  }))

  return (
    <div
      id={SITE_CONTACT_FORM_ID}
      className={cn(EDGE_SURFACE_CLASS, 'min-w-0 scroll-mt-28 overflow-hidden', className)}
    >
      <SiteCardHead icon={EnvelopeSimple}>{m['site.contactForm.head']()}</SiteCardHead>
      <div className="relative">
        <form
          onSubmit={form.submit}
          noValidate
          inert={covered}
          {...SITE_MARKDOWN_SKIP}
          className={cn('relative grid gap-1 p-5', covered && 'invisible')}
        >
          <div className="mb-4 grid gap-2">
            <span id={`${id}-topic`} className={SITE_CONTACT_LABEL_CLASS}>
              {m['site.contactForm.topicLabel']()}
            </span>
            <ChoiceChips
              aria-labelledby={`${id}-topic`}
              options={topics}
              value={form.topic}
              onValueChange={form.setTopic}
              disabled={still}
            />
          </div>
          <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
            <Field
              label={m['site.contactForm.nameLabel']()}
              htmlFor={`${id}-name`}
              error={form.problems.name}
              errorId={`${id}-name-problem`}
              labelClassName={SITE_CONTACT_LABEL_CLASS}
            >
              <Input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                value={form.name}
                maxLength={DASHBOARD_SUPPORT_NAME_MAX}
                placeholder={m['site.contactForm.namePlaceholder']()}
                aria-invalid={form.problems.name ? true : undefined}
                aria-describedby={`${id}-name-problem`}
                disabled={still}
                onChange={(event) => form.setName(event.target.value)}
              />
            </Field>
            <Field
              label={m['site.contactForm.emailLabel']()}
              htmlFor={`${id}-email`}
              error={form.problems.email}
              errorId={`${id}-email-problem`}
              labelClassName={SITE_CONTACT_LABEL_CLASS}
            >
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={form.email}
                maxLength={DASHBOARD_SUPPORT_EMAIL_MAX}
                placeholder={m['site.contactForm.emailPlaceholder']()}
                aria-invalid={form.problems.email ? true : undefined}
                aria-describedby={`${id}-email-problem`}
                disabled={still}
                onChange={(event) => form.setEmail(event.target.value)}
              />
            </Field>
          </div>
          <Field
            label={m['site.contactForm.messageLabel']()}
            htmlFor={`${id}-message`}
            hint={
              <AnimatedNumber
                value={m['site.contactForm.count']({
                  count: homepageCount(form.message.length),
                  max: homepageCount(DASHBOARD_SUPPORT_MESSAGE_MAX),
                })}
                className="text-muted-foreground text-xs"
              />
            }
            error={form.problems.message}
            errorId={`${id}-message-problem`}
            labelClassName={SITE_CONTACT_LABEL_CLASS}
          >
            <Textarea
              id={`${id}-message`}
              name="message"
              rows={SITE_CONTACT_MESSAGE_ROWS}
              value={form.message}
              maxLength={DASHBOARD_SUPPORT_MESSAGE_MAX}
              placeholder={m['site.contactForm.messagePlaceholder']()}
              aria-invalid={form.problems.message ? true : undefined}
              aria-describedby={`${id}-message-problem`}
              disabled={still}
              onChange={(event) => form.setMessage(event.target.value)}
            />
          </Field>
          <div aria-hidden className={SITE_CONTACT_TRAP_CLASS}>
            <label htmlFor={`${id}-blank`}>{m['site.contactForm.trapLabel']()}</label>
            <input
              placeholder={m['site.contactForm.trapLabel']()}
              id={`${id}-blank`}
              name={SITE_CONTACT_TRAP_NAME}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.trap}
              onChange={(event) => form.setTrap(event.target.value)}
            />
          </div>
          {form.botCheck ? (
            <BotCheck siteKey={form.botCheck} round={form.botRound} onToken={form.setBotToken} />
          ) : null}
          <FieldError message={form.failure} collapse className="mb-3 mt-0" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Button type="submit" isLoading={form.busy} disabled={form.closed}>
              <PaperPlaneTilt />
              {m['site.contactForm.send']()}
              <Kbd
                aria-hidden
                keys={SITE_CONTACT_SEND_KEYS}
                tone="inverted"
                className="hidden sm:inline-flex"
              />
            </Button>
            {form.closed ? (
              <SiteContactOff address={form.address} />
            ) : (
              <div className={SITE_CONTACT_NOTE_CLASS}>
                <p>{m['site.contactForm.note']()}</p>
                {form.address ? (
                  <a
                    href={`${SITE_CONTACT_MAIL_SCHEME}${form.address}`}
                    className={cn(
                      EASED_UNDERLINE_CLASS,
                      'hover:text-foreground justify-self-start',
                    )}
                  >
                    {m['site.contactForm.instead']({ email: form.address })}
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </form>
        {covered ? (
          <div className="bg-card absolute inset-0 grid place-items-center">
            <SiteContactSent address={form.sentTo} onAgain={form.again} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
