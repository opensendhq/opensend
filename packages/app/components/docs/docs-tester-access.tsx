import { DOCS_FIELD_LABEL_CLASS, DOCS_TESTER_AUTHS } from '@/constants/docs'
import {
  DOCS_TESTER_AUTH_ITEMS,
  DOCS_TESTER_HINT_CLASS,
  DOCS_TESTER_SECTION_CLASS,
} from '@/constants/docs-tester'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { useDocsTesterAccess } from '@/hooks/use-docs-tester-access'
import type { DocsTesterAccessProps } from '@/types/interfaces/docs'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { PasswordInput } from '@repo/ui/components/password-input'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { Link } from 'react-router'

export function DocsTesterAccess({ auth, email }: DocsTesterAccessProps) {
  const access = useDocsTesterAccess()

  return (
    <div className={DOCS_TESTER_SECTION_CLASS}>
      <div className="flex items-center justify-between gap-3">
        <p className={DOCS_FIELD_LABEL_CLASS}>{m['docs.tester.auth']()}</p>
        <SegmentedToggle
          aria-label={m['docs.tester.auth']()}
          items={DOCS_TESTER_AUTH_ITEMS()}
          value={auth}
          onValueChange={access.choose}
          size={SEGMENTED_TABS_SIZES.COMPACT}
        />
      </div>
      {auth === DOCS_TESTER_AUTHS.KEY ? (
        <>
          <PasswordInput
            value={access.key}
            onChange={(event) => access.setKey(event.target.value)}
            aria-label={m['docs.tester.key']()}
            placeholder={m['docs.tester.keyPlaceholder']({ prefix: PRODUCT_KEY_PREFIX })}
            autoComplete="off"
            spellCheck={false}
          />
          <p className={DOCS_TESTER_HINT_CLASS}>{m['docs.tester.keyHint']()}</p>
        </>
      ) : email ? (
        <p className={DOCS_TESTER_HINT_CLASS}>{m['docs.tester.sessionHint']({ email })}</p>
      ) : (
        <p className={DOCS_TESTER_HINT_CLASS}>
          {m['docs.tester.signedOut']()}{' '}
          <Link
            to={HOMEPAGE_SIGN_IN_PATH}
            className="text-foreground decoration-border hover:decoration-foreground underline underline-offset-4"
          >
            {m['homepage.nav.signIn']()}
          </Link>
        </p>
      )}
    </div>
  )
}
