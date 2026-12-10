import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import { DashboardSetupInputs } from '@/components/dashboard/dashboard-setup-inputs'
import { DocsSceneSignIn } from '@/components/docs/docs-scene-sign-in'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_SERVER_SENDING_KEY_LABEL,
  DASHBOARD_SERVER_SENDING_KEY_NEW,
  DASHBOARD_SERVER_SENDING_OFF,
  DASHBOARD_SERVER_SENDING_SAVE,
} from '@/constants/dashboard-server'
import {
  DASHBOARD_SETUP_ACTION,
  DASHBOARD_SETUP_DESCRIPTION,
  DASHBOARD_SETUP_HEADING,
  DASHBOARD_SETUP_SENDING_DESCRIPTION,
  DASHBOARD_SETUP_SENDING_HEADING,
  DASHBOARD_SETUP_SENDING_LATER,
} from '@/constants/dashboard-setup'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import {
  DOCS_SCENE_FORM_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_SETUP_VALUES,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneSetupProps } from '@/types/types/docs'
import { Warning } from '@phosphor-icons/react'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useId } from 'react'

export function DocsSceneSetup({ scene, mark, step }: DocsSceneSetupProps) {
  const keyId = useId()

  if (scene === DOCS_SCENES.SETUP_SENDING) {
    return (
      <DocsSceneSignIn
        scene={scene}
        title={DASHBOARD_SETUP_SENDING_HEADING}
        description={DASHBOARD_SETUP_SENDING_DESCRIPTION}
      >
        <div className={DOCS_SCENE_FORM_CLASS}>
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            {DASHBOARD_SERVER_SENDING_OFF}
          </Notice>
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.SERVER_SENDING}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DashboardServerSendingChoices
              value={DASHBOARD_SERVER_SENDINGS.PLATFORM}
              blocked={{}}
              disabled={false}
              onValueChange={() => undefined}
            />
          </DocsWalkthroughMark>
          <Field
            label={DASHBOARD_SERVER_SENDING_KEY_LABEL}
            hint={DASHBOARD_SERVER_SENDING_KEY_NEW}
            htmlFor={keyId}
            collapseError
          >
            <PasswordInput
              id={keyId}
              name="platform-key"
              autoComplete="off"
              value=""
              onChange={() => undefined}
            />
          </Field>
          <Button type="button">{DASHBOARD_SERVER_SENDING_SAVE}</Button>
        </div>
        <Button type="button" variant="ghost">
          {DASHBOARD_SETUP_SENDING_LATER}
        </Button>
      </DocsSceneSignIn>
    )
  }

  return (
    <DocsSceneSignIn
      scene={scene}
      title={DASHBOARD_SETUP_HEADING}
      description={DASHBOARD_SETUP_DESCRIPTION}
    >
      <div className={DOCS_SCENE_FORM_CLASS}>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.SETUP_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardSetupInputs
            values={DOCS_SCENE_SETUP_VALUES}
            problems={{}}
            autoFocus={false}
            onChange={() => undefined}
          />
        </DocsWalkthroughMark>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.SETUP_SUBMIT}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <Button type="button">
            {DASHBOARD_SETUP_ACTION}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
        </DocsWalkthroughMark>
      </div>
    </DocsSceneSignIn>
  )
}
