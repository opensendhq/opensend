import { DASHBOARD_BASE64 } from '@repo/api/constants/dashboard-emails'
import { valuesOf } from '@repo/api/constants/sets'
import type { Socket, SocketHandler, TCPSocketListener } from 'bun'
import { readFileSync } from 'node:fs'
import { SERVER_DIGITS } from '#server/constants/server'
import {
  SMTP_AUTH_BAD,
  SMTP_AUTH_BASE64,
  SMTP_AUTH_CANCEL,
  SMTP_AUTH_CANCELLED,
  SMTP_AUTH_DONE,
  SMTP_AUTH_ENCRYPT,
  SMTP_AUTH_EXTENSION,
  SMTP_AUTH_IN_MAIL,
  SMTP_AUTH_MECHANISM,
  SMTP_AUTH_NEEDED,
  SMTP_AUTH_OK,
  SMTP_AUTH_PASSWORD_CHALLENGE,
  SMTP_AUTH_PLAIN_CHALLENGE,
  SMTP_AUTH_SYNTAX,
  SMTP_AUTH_TOO_MANY,
  SMTP_AUTH_UNCHECKED,
  SMTP_AUTH_USER_CHALLENGE,
  SMTP_BASE64,
  SMTP_BASE64_GROUP,
  SMTP_BODY_TYPES,
  SMTP_BUSY,
  SMTP_BYE,
  SMTP_CARRIAGE_RETURN,
  SMTP_CERT_CHECK_MS,
  SMTP_COMMAND_ARGUMENT,
  SMTP_CONTENT_START,
  SMTP_CONTINUED,
  SMTP_DATA_FIRST,
  SMTP_DATA_GO,
  SMTP_DATA_SYNTAX,
  SMTP_DOT,
  SMTP_EHLO_FIRST,
  SMTP_EHLO_SYNTAX,
  SMTP_EMPTY,
  SMTP_EMPTY_RESPONSE,
  SMTP_ENV,
  SMTP_EXTENSIONS,
  SMTP_FAILED,
  SMTP_IDLE,
  SMTP_KEY_CHECKS,
  SMTP_LIMITS,
  SMTP_LINE_END,
  SMTP_LINE_END_BYTES,
  SMTP_LINE_TOO_LONG,
  SMTP_MAIL_ARGUMENT,
  SMTP_MAIL_NESTED,
  SMTP_MAIL_SYNTAX,
  SMTP_MAILBOX,
  SMTP_MECHANISMS,
  SMTP_NO_STARTTLS,
  SMTP_OK,
  SMTP_PARAM_AUTH,
  SMTP_PARAM_BODY,
  SMTP_PARAM_SEPARATOR,
  SMTP_PARAM_SIZE,
  SMTP_PARAMETER,
  SMTP_PHASES,
  SMTP_PLAIN_PARTS,
  SMTP_PLAIN_SEPARATOR,
  SMTP_PROBE_HOST,
  SMTP_PROBE_PORT,
  SMTP_PROBLEMS,
  SMTP_RAW,
  SMTP_RCPT_ARGUMENT,
  SMTP_RCPT_FIRST,
  SMTP_RCPT_SYNTAX,
  SMTP_RECIPIENT_BAD,
  SMTP_RECIPIENT_OK,
  SMTP_RESET,
  SMTP_SENDER_BAD,
  SMTP_SENDER_OK,
  SMTP_SIZE_EXTENSION,
  SMTP_SPACE,
  SMTP_STOP_GRACE_MS,
  SMTP_STOPPING,
  SMTP_TEXT,
  SMTP_TLS_ERROR,
  SMTP_TLS_ERROR_PREFIX,
  SMTP_TOO_MANY_COMMANDS,
  SMTP_UNKNOWN,
  SMTP_UNREADABLE,
  SMTP_VERBS,
  SMTP_VRFY,
  SMTP_WHITESPACE,
  smtpGreeting,
  smtpHello,
  smtpLongLine,
  smtpTooLarge,
  smtpTooManyRecipients,
} from '#server/constants/smtp'
import { errorText } from '#server/lib/log'
import { isTrustedPeer, trustedProxiesOf } from '#server/lib/proxies'
import {
  acceptedReply,
  checkKey,
  keyRefused,
  refusedReply,
  sendLetter,
} from '#server/lib/smtp-api'
import { lettersOf } from '#server/lib/smtp-message'
import type {
  SmtpCertificate,
  SmtpConnection,
  SmtpEnvelope,
  SmtpListen,
  SmtpListeners,
  SmtpRelay,
  SmtpRelayOptions,
  SmtpReply,
  SmtpSent,
  SmtpSettings,
} from '#server/types/interfaces/smtp'
import type { SmtpWaiter } from '#server/types/types/smtp'

const bodyTypes: string[] = valuesOf(SMTP_BODY_TYPES)

export const smtpReplyText = (reply: SmtpReply): string => {
  const prefix = reply.enhanced ? `${reply.enhanced}${SMTP_SPACE}` : ''
  const last = reply.lines.length - 1
  return reply.lines
    .map(
      (line, index) =>
        `${reply.code}${index === last ? SMTP_SPACE : SMTP_CONTINUED}${prefix}${line}${SMTP_LINE_END}`,
    )
    .join('')
}

const certificateOf = (settings: SmtpSettings): SmtpCertificate => {
  try {
    return { cert: readFileSync(settings.certFile, SMTP_TEXT), key: readFileSync(settings.keyFile, SMTP_TEXT) }
  } catch (error) {
    throw new Error(SMTP_PROBLEMS.unreadable(SMTP_ENV.CERT, SMTP_ENV.KEY, errorText(error)), {
      cause: error,
    })
  }
}

const isTlsError = (error: unknown): boolean => {
  const code = error instanceof Error ? (error as NodeJS.ErrnoException).code : undefined
  return code === SMTP_TLS_ERROR || code?.startsWith(SMTP_TLS_ERROR_PREFIX) === true
}

const decoded = (text: string): string | null => {
  const value = text.trim() === SMTP_EMPTY_RESPONSE ? '' : text.trim()
  if (value.length % SMTP_BASE64_GROUP !== 0 || !DASHBOARD_BASE64.test(value)) return null
  return Buffer.from(value, SMTP_BASE64).toString(SMTP_TEXT)
}

const connectionOf = (secure: boolean, peer: string, clearAuth: boolean): SmtpConnection => ({
  secure,
  peer,
  clearAuth,
  counted: false,
  refused: false,
  welcomed: false,
  input: SMTP_EMPTY,
  outbox: SMTP_EMPTY,
  ending: false,
  phase: SMTP_PHASES.COMMAND,
  greeted: false,
  key: null,
  failures: 0,
  commands: 0,
  sender: null,
  recipients: [],
  content: SMTP_EMPTY,
  used: 0,
  size: 0,
  tooLarge: false,
  lineTooLong: false,
  continued: false,
  pumping: false,
  idle: null,
})

const resetMail = (c: SmtpConnection): void => {
  c.sender = null
  c.recipients = []
  c.content = SMTP_EMPTY
  c.used = 0
  c.size = 0
  c.tooLarge = false
  c.lineTooLong = false
  c.continued = false
}

const append = (c: SmtpConnection, bytes: Buffer): void => {
  const need = c.used + bytes.length
  if (need > c.content.length) {
    const grown = Buffer.allocUnsafe(Math.max(need, c.content.length * 2, SMTP_CONTENT_START))
    c.content.copy(grown, 0, 0, c.used)
    c.content = grown
  }
  bytes.copy(c.content, c.used)
  c.used = need
}

export const startSmtpRelay = async (
  settings: SmtpSettings,
  options: SmtpRelayOptions,
): Promise<SmtpRelay> => {
  const limits = options.limits ?? SMTP_LIMITS
  const trusted = trustedProxiesOf(settings.trustedProxies)
  const sockets = new Set<Socket<SmtpConnection>>()
  const busyWork = new Set<Promise<unknown>>()
  const waiting: SmtpWaiter[] = []
  const listeners: SmtpListeners = { tls: null, plain: null }
  let active = 0
  let delivering = 0
  let stopping = false
  let certificate: SmtpCertificate | null = settings.tls ? certificateOf(settings) : null

  const flush = (socket: Socket<SmtpConnection>): void => {
    const c = socket.data
    if (c.outbox.length > 0) {
      const written = socket.write(c.outbox)
      if (written < 0) return
      c.outbox = written >= c.outbox.length ? SMTP_EMPTY : c.outbox.subarray(written)
    }
    if (c.outbox.length === 0 && c.ending) socket.end()
  }

  const say = (socket: Socket<SmtpConnection>, reply: SmtpReply): void => {
    const c = socket.data
    if (c.ending || c.phase === SMTP_PHASES.CLOSED) return
    const bytes = Buffer.from(smtpReplyText(reply), SMTP_RAW)
    c.outbox = c.outbox.length > 0 ? Buffer.concat([c.outbox, bytes]) : bytes
    if (reply.close) c.ending = true
    flush(socket)
  }

  const quiet = (socket: Socket<SmtpConnection>): void => {
    const c = socket.data
    if (c.idle) clearTimeout(c.idle)
    c.idle = null
  }

  const armIdle = (socket: Socket<SmtpConnection>): void => {
    const c = socket.data
    quiet(socket)
    if (c.ending || c.phase === SMTP_PHASES.CLOSED) return
    c.idle = setTimeout(() => {
      c.idle = null
      if (c.pumping) return
      if (c.welcomed) say(socket, SMTP_IDLE)
      else socket.terminate()
    }, limits.idleMs)
  }

  const forget = (socket: Socket<SmtpConnection>): void => {
    const c = socket.data
    if (!sockets.has(socket)) return
    sockets.delete(socket)
    quiet(socket)
    c.phase = SMTP_PHASES.CLOSED
    c.key = null
    c.input = SMTP_EMPTY
    c.outbox = SMTP_EMPTY
    resetMail(c)
    if (c.counted) active -= 1
    c.counted = false
  }

  const withSlot = async <T>(work: () => Promise<T>): Promise<T> => {
    if (delivering >= limits.deliveries) {
      await new Promise<void>((resolve) => waiting.push(resolve))
    } else {
      delivering += 1
    }
    try {
      return await work()
    } finally {
      const next = waiting.shift()
      if (next) next()
      else delivering -= 1
    }
  }

  const failed = (c: SmtpConnection): SmtpReply => {
    c.failures += 1
    return c.failures >= limits.authFailures ? SMTP_AUTH_TOO_MANY : SMTP_AUTH_BAD
  }

  const signIn = async (c: SmtpConnection, key: string): Promise<SmtpReply> => {
    c.phase = SMTP_PHASES.COMMAND
    const checked = await checkKey(options.api, key, c.peer)
    if (checked === SMTP_KEY_CHECKS.UNKNOWN) return SMTP_AUTH_UNCHECKED
    if (checked === SMTP_KEY_CHECKS.BAD) return failed(c)
    c.key = key
    return SMTP_AUTH_OK
  }

  const plainAnswer = (c: SmtpConnection, text: string): SmtpReply | Promise<SmtpReply> => {
    c.phase = SMTP_PHASES.COMMAND
    if (text.trim() === SMTP_AUTH_CANCEL) return SMTP_AUTH_CANCELLED
    const value = decoded(text)
    if (value === null) return SMTP_AUTH_BASE64
    const parts = value.split(SMTP_PLAIN_SEPARATOR)
    if (parts.length !== SMTP_PLAIN_PARTS) return failed(c)
    return signIn(c, parts[SMTP_PLAIN_PARTS - 1] ?? '')
  }

  const userAnswer = (c: SmtpConnection, text: string): SmtpReply => {
    c.phase = SMTP_PHASES.COMMAND
    if (text.trim() === SMTP_AUTH_CANCEL) return SMTP_AUTH_CANCELLED
    if (decoded(text) === null) return SMTP_AUTH_BASE64
    c.phase = SMTP_PHASES.AUTH_PASSWORD
    return SMTP_AUTH_PASSWORD_CHALLENGE
  }

  const passwordAnswer = (c: SmtpConnection, text: string): SmtpReply | Promise<SmtpReply> => {
    c.phase = SMTP_PHASES.COMMAND
    if (text.trim() === SMTP_AUTH_CANCEL) return SMTP_AUTH_CANCELLED
    const value = decoded(text)
    if (value === null) return SMTP_AUTH_BASE64
    return signIn(c, value)
  }

  const authCommand = (c: SmtpConnection, argument: string): SmtpReply | Promise<SmtpReply> => {
    if (!c.greeted) return SMTP_EHLO_FIRST
    if (!c.clearAuth) return SMTP_AUTH_ENCRYPT
    if (c.key) return SMTP_AUTH_DONE
    if (c.sender !== null) return SMTP_AUTH_IN_MAIL
    const [mechanism = '', initial] = argument.split(SMTP_WHITESPACE)
    const chosen = mechanism.toUpperCase()
    if (!chosen) return SMTP_AUTH_SYNTAX
    if (chosen === SMTP_MECHANISMS.PLAIN) {
      if (initial !== undefined) return plainAnswer(c, initial)
      c.phase = SMTP_PHASES.AUTH_PLAIN
      return SMTP_AUTH_PLAIN_CHALLENGE
    }
    if (chosen === SMTP_MECHANISMS.LOGIN) {
      if (initial !== undefined) return userAnswer(c, initial)
      c.phase = SMTP_PHASES.AUTH_USER
      return SMTP_AUTH_USER_CHALLENGE
    }
    return SMTP_AUTH_MECHANISM
  }

  const helloCommand = (c: SmtpConnection, argument: string, extended: boolean): SmtpReply => {
    if (!argument) return SMTP_EHLO_SYNTAX
    resetMail(c)
    c.greeted = true
    if (!extended) return smtpHello(options.name, [])
    const extensions = [
      `${SMTP_SIZE_EXTENSION}${SMTP_SPACE}${limits.messageBytes}`,
      ...SMTP_EXTENSIONS,
      ...(c.clearAuth ? [SMTP_AUTH_EXTENSION] : []),
    ]
    return smtpHello(options.name, extensions)
  }

  const mailCommand = (c: SmtpConnection, argument: string): SmtpReply => {
    if (!c.greeted) return SMTP_EHLO_FIRST
    if (!c.key) return SMTP_AUTH_NEEDED
    if (c.sender !== null) return SMTP_MAIL_NESTED
    const match = SMTP_MAIL_ARGUMENT.exec(argument)
    if (!match) return SMTP_MAIL_SYNTAX
    const address = (match[1] ?? '').trim()
    if (address && !SMTP_MAILBOX.test(address)) return SMTP_SENDER_BAD
    const parameters = (match[2] ?? '').split(SMTP_WHITESPACE).filter((entry) => entry !== '')
    for (const parameter of parameters) {
      const [name = '', value = ''] = parameter.split(SMTP_PARAM_SEPARATOR)
      const asked = name.toUpperCase()
      if (asked === SMTP_PARAM_SIZE && SERVER_DIGITS.test(value)) {
        if (Number(value) > limits.messageBytes) return smtpTooLarge(limits.messageBytes)
        continue
      }
      if (asked === SMTP_PARAM_BODY && bodyTypes.includes(value.toUpperCase())) continue
      if (asked === SMTP_PARAM_AUTH) continue
      return SMTP_PARAMETER
    }
    resetMail(c)
    c.sender = address
    return SMTP_SENDER_OK
  }

  const rcptCommand = (c: SmtpConnection, argument: string): SmtpReply => {
    if (c.sender === null) return SMTP_RCPT_FIRST
    const match = SMTP_RCPT_ARGUMENT.exec(argument)
    if (!match) return SMTP_RCPT_SYNTAX
    if ((match[2] ?? '').trim()) return SMTP_PARAMETER
    const address = (match[1] ?? '').trim()
    if (!SMTP_MAILBOX.test(address)) return SMTP_RECIPIENT_BAD
    const lower = address.toLowerCase()
    if (c.recipients.some((held) => held.toLowerCase() === lower)) return SMTP_RECIPIENT_OK
    if (c.recipients.length >= limits.recipients) return smtpTooManyRecipients(limits.recipients)
    c.recipients.push(address)
    return SMTP_RECIPIENT_OK
  }

  const dataCommand = (c: SmtpConnection, argument: string): SmtpReply => {
    if (argument) return SMTP_DATA_SYNTAX
    if (c.sender === null) return SMTP_RCPT_FIRST
    if (c.recipients.length === 0) return SMTP_DATA_FIRST
    c.content = SMTP_EMPTY
    c.used = 0
    c.size = 0
    c.tooLarge = false
    c.lineTooLong = false
    c.continued = false
    c.phase = SMTP_PHASES.DATA
    return SMTP_DATA_GO
  }

  const answerLine = (c: SmtpConnection, line: string): SmtpReply | Promise<SmtpReply> => {
    if (c.phase === SMTP_PHASES.AUTH_PLAIN) return plainAnswer(c, line)
    if (c.phase === SMTP_PHASES.AUTH_USER) return userAnswer(c, line)
    if (c.phase === SMTP_PHASES.AUTH_PASSWORD) return passwordAnswer(c, line)
    c.commands += 1
    if (c.commands > limits.commands) return SMTP_TOO_MANY_COMMANDS
    const [, word = '', argument = ''] = SMTP_COMMAND_ARGUMENT.exec(line.trim()) ?? []
    const rest = argument.trim()
    switch (word.toUpperCase()) {
      case SMTP_VERBS.EHLO:
        return helloCommand(c, rest, true)
      case SMTP_VERBS.HELO:
        return helloCommand(c, rest, false)
      case SMTP_VERBS.AUTH:
        return authCommand(c, rest)
      case SMTP_VERBS.MAIL:
        return mailCommand(c, rest)
      case SMTP_VERBS.RCPT:
        return rcptCommand(c, rest)
      case SMTP_VERBS.DATA:
        return dataCommand(c, rest)
      case SMTP_VERBS.RSET:
        resetMail(c)
        return SMTP_RESET
      case SMTP_VERBS.NOOP:
        return SMTP_OK
      case SMTP_VERBS.QUIT:
        return SMTP_BYE
      case SMTP_VERBS.VRFY:
        return SMTP_VRFY
      case SMTP_VERBS.STARTTLS:
        return SMTP_NO_STARTTLS
      default:
        return SMTP_UNKNOWN
    }
  }

  const delivered = async (
    c: SmtpConnection,
    message: Buffer,
    envelope: SmtpEnvelope,
  ): Promise<SmtpReply> => {
    const letters = await lettersOf(message, envelope).catch((error: unknown) => {
      options.log.warn('smtp_unreadable', { error: errorText(error) })
      return null
    })
    if (!letters) return SMTP_UNREADABLE
    const key = c.key ?? ''
    const sent: SmtpSent[] = []
    for (const letter of letters) {
      const answer = await sendLetter(options.api, key, letter.input, c.peer)
      if (!answer.ok || !answer.sent) {
        if (keyRefused(answer)) c.key = null
        return refusedReply(answer, sent, letters.length)
      }
      sent.push(answer.sent)
    }
    return acceptedReply(sent)
  }

  const finished = (c: SmtpConnection): SmtpReply | Promise<SmtpReply> => {
    const envelope: SmtpEnvelope = { sender: c.sender ?? '', recipients: [...c.recipients] }
    const message = c.content.subarray(0, c.used)
    const { tooLarge, lineTooLong } = c
    resetMail(c)
    c.phase = SMTP_PHASES.COMMAND
    if (tooLarge) return smtpTooLarge(limits.messageBytes)
    if (lineTooLong) return smtpLongLine(limits.lineBytes)
    return withSlot(() => delivered(c, message, envelope))
  }

  const takeData = (c: SmtpConnection): boolean => {
    for (;;) {
      const at = c.input.indexOf(SMTP_LINE_END)
      if (at < 0) {
        if (c.input.length > limits.lineBytes) {
          const keep = c.input[c.input.length - 1] === SMTP_CARRIAGE_RETURN ? 1 : 0
          c.size += c.input.length - keep
          c.lineTooLong = true
          c.continued = true
          c.content = SMTP_EMPTY
          c.input = Buffer.from(c.input.subarray(c.input.length - keep))
        }
        return false
      }
      const line = c.input.subarray(0, at)
      const whole = c.input.subarray(0, at + SMTP_LINE_END_BYTES)
      c.input = c.input.subarray(at + SMTP_LINE_END_BYTES)
      if (c.continued) {
        c.continued = false
        c.size += whole.length
        continue
      }
      if (line.length === 1 && line.toString(SMTP_RAW) === SMTP_DOT) return true
      if (whole.length > limits.lineBytes) c.lineTooLong = true
      const stuffed = line.length > 0 && line.toString(SMTP_RAW, 0, 1) === SMTP_DOT
      const kept = stuffed ? whole.subarray(1) : whole
      c.size += kept.length
      if (c.size > limits.messageBytes) c.tooLarge = true
      if (c.tooLarge || c.lineTooLong) c.content = SMTP_EMPTY
      else append(c, kept)
    }
  }

  const takeLine = (c: SmtpConnection): string | null => {
    const at = c.input.indexOf(SMTP_LINE_END)
    if (at < 0) return null
    const line = c.input.toString(SMTP_RAW, 0, at)
    c.input = c.input.subarray(at + SMTP_LINE_END_BYTES)
    return line
  }

  const busy = async (
    socket: Socket<SmtpConnection>,
    work: Promise<SmtpReply>,
  ): Promise<SmtpReply> => {
    quiet(socket)
    socket.pause()
    busyWork.add(work)
    try {
      return await work
    } finally {
      busyWork.delete(work)
      if (socket.data.phase !== SMTP_PHASES.CLOSED) socket.resume()
    }
  }

  const step = (socket: Socket<SmtpConnection>): SmtpReply | Promise<SmtpReply> | null => {
    const c = socket.data
    if (c.phase === SMTP_PHASES.DATA) return takeData(c) ? finished(c) : null
    const line = takeLine(c)
    if (line === null) return c.input.length >= limits.lineBytes ? SMTP_LINE_TOO_LONG : null
    if (line.length + SMTP_LINE_END_BYTES > limits.lineBytes) return SMTP_LINE_TOO_LONG
    return answerLine(c, line)
  }

  const pump = async (socket: Socket<SmtpConnection>): Promise<void> => {
    const c = socket.data
    if (c.pumping) return
    c.pumping = true
    try {
      while (!c.ending && c.phase !== SMTP_PHASES.CLOSED) {
        if (stopping) {
          say(socket, SMTP_STOPPING)
          break
        }
        const next = step(socket)
        if (next === null) break
        say(socket, next instanceof Promise ? await busy(socket, next) : next)
      }
    } catch (error) {
      options.log.error('smtp_failed', { error: errorText(error) })
      say(socket, SMTP_FAILED)
    } finally {
      c.pumping = false
      if (!c.ending && c.phase !== SMTP_PHASES.CLOSED) armIdle(socket)
    }
  }

  const welcome = (socket: Socket<SmtpConnection>): void => {
    const c = socket.data
    c.welcomed = true
    if (stopping) say(socket, SMTP_STOPPING)
    else if (c.refused) say(socket, SMTP_BUSY)
    else say(socket, smtpGreeting(options.name))
  }

  const opened = (socket: Socket<SmtpConnection>, secure: boolean): void => {
    const peer = options.peerOf?.(socket) ?? socket.remoteAddress
    const c = connectionOf(secure, peer, secure || isTrustedPeer(peer, trusted))
    socket.data = c
    sockets.add(socket)
    if (active >= limits.connections) c.refused = true
    else {
      active += 1
      c.counted = true
    }
    armIdle(socket)
    if (!secure) welcome(socket)
  }

  const received = (socket: Socket<SmtpConnection>, chunk: Buffer): void => {
    const c = socket.data
    if (c.ending || c.phase === SMTP_PHASES.CLOSED || c.refused) return
    const copy = Buffer.from(chunk)
    c.input = c.input.length > 0 ? Buffer.concat([c.input, copy]) : copy
    if (!c.pumping) armIdle(socket)
    void pump(socket)
  }

  const handlers = (secure: boolean): SocketHandler<SmtpConnection> => ({
    open: (socket) => opened(socket, secure),
    ...(secure
      ? {
          handshake: (socket: Socket<SmtpConnection>, success: boolean) => {
            if (success) welcome(socket)
            else socket.terminate()
          },
        }
      : {}),
    data: (socket, chunk) => received(socket, chunk),
    drain: (socket) => flush(socket),
    close: (socket) => forget(socket),
    error: (socket) => forget(socket),
  })

  const listen = (
    where: SmtpListen,
    secure: boolean,
    tls: SmtpCertificate | null,
  ): TCPSocketListener<SmtpConnection> =>
    Bun.listen<SmtpConnection>({
      hostname: where.host,
      port: where.port,
      ...(tls ? { tls: { cert: tls.cert, key: tls.key } } : {}),
      socket: handlers(secure),
    })

  const listenOrSay = (
    where: SmtpListen,
    secure: boolean,
    tls: SmtpCertificate | null,
  ): TCPSocketListener<SmtpConnection> => {
    try {
      return listen(where, secure, tls)
    } catch (error) {
      const sentence = isTlsError(error)
        ? SMTP_PROBLEMS.unreadable(SMTP_ENV.CERT, SMTP_ENV.KEY, errorText(error))
        : SMTP_PROBLEMS.notBound(
            secure ? SMTP_ENV.PORT : SMTP_ENV.PLAIN_PORT,
            where.port,
            errorText(error),
          )
      throw new Error(sentence, { cause: error })
    }
  }

  const recheck = (): boolean => {
    const held = certificate
    const where = settings.tls
    const running = listeners.tls
    if (!held || !where || !running || stopping) return false
    let next: SmtpCertificate
    try {
      next = certificateOf(settings)
    } catch (error) {
      options.log.warn('smtp_certificate_unreadable', { error: errorText(error) })
      return false
    }
    if (next.cert === held.cert && next.key === held.key) return false
    try {
      Bun.listen<SmtpConnection>({
        hostname: SMTP_PROBE_HOST,
        port: SMTP_PROBE_PORT,
        tls: { cert: next.cert, key: next.key },
        socket: { data: () => undefined },
      }).stop(true)
    } catch (error) {
      options.log.warn('smtp_certificate_refused', { error: errorText(error) })
      return false
    }
    const bound: SmtpListen = { host: where.host, port: running.port }
    running.stop(false)
    try {
      listeners.tls = listen(bound, true, next)
    } catch (error) {
      listeners.tls = listen(bound, true, held)
      options.log.error('smtp_certificate_failed', { error: errorText(error) })
      return false
    }
    certificate = next
    options.log.info('smtp_certificate_loaded', { port: bound.port })
    return true
  }

  const stop = async (): Promise<void> => {
    if (stopping) return
    stopping = true
    clearInterval(checks)
    listeners.tls?.stop(false)
    listeners.plain?.stop(false)
    for (const socket of sockets) {
      if (!socket.data.welcomed) socket.terminate()
      else if (!socket.data.pumping) say(socket, SMTP_STOPPING)
    }
    await Promise.race([Promise.allSettled(busyWork), Bun.sleep(SMTP_STOP_GRACE_MS)])
    for (const socket of sockets) socket.terminate()
    listeners.tls?.stop(true)
    listeners.plain?.stop(true)
  }

  if (settings.tls && certificate) listeners.tls = listenOrSay(settings.tls, true, certificate)
  try {
    if (settings.plain) listeners.plain = listenOrSay(settings.plain, false, null)
  } catch (error) {
    listeners.tls?.stop(true)
    throw error
  }
  const checks = setInterval(() => {
    try {
      recheck()
    } catch (error) {
      options.log.error('smtp_certificate_failed', { error: errorText(error) })
    }
  }, SMTP_CERT_CHECK_MS)
  options.log.info('smtp_started', {
    tls: listeners.tls?.port ?? null,
    plain: listeners.plain?.port ?? null,
  })

  return {
    get port() {
      return listeners.tls?.port ?? null
    },
    get plainPort() {
      return listeners.plain?.port ?? null
    },
    recheck,
    stop,
  }
}
