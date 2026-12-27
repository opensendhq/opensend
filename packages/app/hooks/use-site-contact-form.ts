import {
  SITE_CONTACT_BOT_SLOW,
  SITE_CONTACT_FAILED,
  SITE_CONTACT_FIRST_TOPIC,
  SITE_CONTACT_NO_PROBLEMS,
  SITE_CONTACT_OPTIONS_STALE_MS,
  SITE_CONTACT_QUERY_KEY,
  SITE_CONTACT_REFUSALS,
  SITE_CONTACT_UNREACHABLE,
  siteContactProblems,
} from '@/constants/site-contact-form'
import { SITE_CONTACT_FORM_ID, SITE_CONTACT_TOPIC_PARAM } from '@/constants/site-contact-path'
import type {
  SiteContactFormState,
  SiteContactProblems,
} from '@/types/interfaces/site-contact-form'
import type { DashboardSupportTopic } from '@repo/api/types/types/dashboard-support'
import { DASHBOARD_SUPPORT_TOPICS } from '@repo/api/constants/dashboard-support'
import { supportMessageRefusal, supportOptions } from '@repo/client/lib/support'
import { DASHBOARD_SIGN_IN_BOT_WAIT_MS } from '@/constants/dashboard-sign-in'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { toast } from '@repo/ui/lib/toast'

const topicNamed = (value: string | null): DashboardSupportTopic | undefined =>
  valuesOf(DASHBOARD_SUPPORT_TOPICS).find((topic) => topic === value)

export function useSiteContactForm(): SiteContactFormState {
  const [params] = useSearchParams()
  const asked = params.get(SITE_CONTACT_TOPIC_PARAM)
  const hydrated = useHydrated()
  const linked = hydrated ? topicNamed(asked) : undefined
  const [chosen, setChosen] = useState<DashboardSupportTopic | null>(null)
  const topic = chosen ?? linked ?? SITE_CONTACT_FIRST_TOPIC
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [problems, setProblems] = useState<SiteContactProblems>(SITE_CONTACT_NO_PROBLEMS)
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const [botRound, setBotRound] = useState(0)
  const botToken = useRef('')
  const botWait = useRef<number | null>(null)
  const options = useQuery({
    queryKey: SITE_CONTACT_QUERY_KEY,
    queryFn: supportOptions,
    staleTime: SITE_CONTACT_OPTIONS_STALE_MS,
    retry: false,
    refetchOnWindowFocus: false,
  })
  const botCheck = options.data?.botCheck ?? null

  useEffect(() => {
    if (!linked) return
    document.getElementById(SITE_CONTACT_FORM_ID)?.scrollIntoView({ block: 'center' })
  }, [linked])

  useEffect(
    () => () => {
      if (botWait.current !== null) window.clearTimeout(botWait.current)
    },
    [],
  )

  const failed = (line: string) => {
    setFailure(line)
    toast.error(m['site.contactForm.failedTitle'](), { description: line })
  }

  const send = (token: string) => {
    const address = email.trim().toLowerCase()
    setBusy(true)
    setFailure('')
    void supportMessageRefusal(
      {
        topic,
        name: name.trim(),
        email: address,
        message: message.trim(),
        ...(trap ? { leaveBlank: trap } : {}),
      },
      token,
    )
      .then((refusal) => {
        if (refusal) {
          failed((SITE_CONTACT_REFUSALS[refusal] ?? SITE_CONTACT_FAILED)())
          return
        }
        setSentTo(address)
        setMessage('')
      })
      .catch(() => failed(SITE_CONTACT_UNREACHABLE()))
      .finally(() => {
        setBusy(false)
        botToken.current = ''
        setBotRound((round) => round + 1)
      })
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const found = siteContactProblems({ name, email, message })
    setProblems(found)
    if (found.name || found.email || found.message) return
    if (!botCheck || botToken.current) {
      send(botToken.current)
      return
    }
    setBusy(true)
    setFailure('')
    botWait.current = window.setTimeout(() => {
      botWait.current = null
      setBusy(false)
      failed(SITE_CONTACT_BOT_SLOW())
    }, DASHBOARD_SIGN_IN_BOT_WAIT_MS)
  }

  const setBotToken = (token: string) => {
    botToken.current = token
    if (!token || botWait.current === null) return
    window.clearTimeout(botWait.current)
    botWait.current = null
    send(token)
  }

  return {
    topic,
    name,
    email,
    message,
    trap,
    problems,
    failure,
    busy,
    sentTo,
    closed: options.data?.open === false,
    address: options.data?.email ?? null,
    botCheck,
    botRound,
    setTopic: (value) => setChosen(topicNamed(value) ?? SITE_CONTACT_FIRST_TOPIC),
    setName: (value) => {
      setName(value)
      setProblems((held) => ({ ...held, name: '' }))
    },
    setEmail: (value) => {
      setEmail(value)
      setProblems((held) => ({ ...held, email: '' }))
    },
    setMessage: (value) => {
      setMessage(value)
      setProblems((held) => ({ ...held, message: '' }))
    },
    setTrap,
    setBotToken,
    submit,
    again: () => {
      setSentTo('')
      setFailure('')
    },
  }
}
