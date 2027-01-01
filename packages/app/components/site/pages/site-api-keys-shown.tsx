import {
  SITE_API_KEYS_KEPT,
  SITE_API_KEYS_KEY_ID,
  SITE_API_KEYS_TOKEN,
  SITE_API_KEYS_TYPE_SPEED,
} from '@/constants/site-api-keys'
import { PropertyList } from '@repo/ui/components/property-list'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { HOMEPAGE_RESPONSE_STATUS } from '@/constants/homepage'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { MethodTag } from '@repo/ui/components/method-tag'
import { CopyField } from '@repo/ui/components/copy-field'
import { SiteWindow } from '@/components/site/site-window'
import { Info, Key, LockKey } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'
import { Badge } from '@repo/ui/components/badge'
import { motion, useInView } from 'motion/react'
import { useRef } from 'react'

export function SiteApiKeysShown() {
  const figure = useRef<HTMLDivElement>(null)
  const seen = useInView(figure, { once: true, amount: 0.3 })
  const still = useStillMotion()
  const typed = useTypedCount(SITE_API_KEYS_TOKEN.length, seen, SITE_API_KEYS_TYPE_SPEED)
  const made = typed >= SITE_API_KEYS_TOKEN.length

  return (
    <div ref={figure} className="grid min-w-0 gap-4">
      <SiteWindow
        label={m['site.apiKeys.shownWindow']()}
        title={
          <>
            <Key aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{m['site.apiKeys.shownTitle']()}</span>
            <Badge variant={TIMELINE_TONES.INFO}>{m['site.apiKeys.shownBadge']()}</Badge>
          </>
        }
      >
        <div className="grid gap-3 p-5">
          <CopyField
            name={m['site.apiKeys.shownName']()}
            value={SITE_API_KEYS_TOKEN.slice(0, typed)}
            copyLabel={m['site.apiKeys.copyKey']()}
          />
          <Notice still tone="warn" icon={Info}>
            {m['site.apiKeys.shownNotice']()}
          </Notice>
        </div>
      </SiteWindow>
      <motion.div
        initial={false}
        animate={{ opacity: made ? 1 : 0.4 }}
        transition={{ duration: still ? 0 : 0.35 }}
        className="min-w-0"
      >
        <SiteWindow
          label={m['site.apiKeys.keptWindow']()}
          title={
            <>
              <LockKey aria-hidden className="text-muted-foreground size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{m['site.apiKeys.keptTitle']()}</span>
            </>
          }
        >
          <div className="p-5">
            <PropertyList columns={2} className="gap-y-4" items={SITE_API_KEYS_KEPT()} />
          </div>
          <div className="flex min-h-10 items-center gap-3 border-t px-4 py-1.5 font-mono text-xs">
            <MethodTag method={HTTP_METHODS.POST} size="bar" />
            <span className="text-muted-foreground min-w-0 flex-1 truncate">
              {API_PATHS.DASHBOARD_API_KEYS}
            </span>
            <Badge variant={TIMELINE_TONES.SUCCESS} className="font-mono">
              {HOMEPAGE_RESPONSE_STATUS}
            </Badge>
            <span className="text-foreground">{SITE_API_KEYS_KEY_ID}</span>
          </div>
        </SiteWindow>
      </motion.div>
    </div>
  )
}
