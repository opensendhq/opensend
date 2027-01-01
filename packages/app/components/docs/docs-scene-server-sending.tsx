import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_SERVER_SENDING_FORM_CLASS,
  DASHBOARD_SERVER_SENDING_KEY_LABEL,
  DASHBOARD_SERVER_SENDING_KEY_NEW,
  DASHBOARD_SERVER_SENDING_KEY_SAVED,
  DASHBOARD_SERVER_SENDING_OFF,
  DASHBOARD_SERVER_SENDING_RUNNING,
  DASHBOARD_SERVER_SENDING_SAVE,
  DASHBOARD_SERVER_SENDING_SAVE_CLASS,
} from '@/constants/dashboard-server'
import {
  DOCS_SCENE_MARKS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
  docsSendingBlocked,
} from '@/constants/docs-scenes'
import type { DocsSceneServerSendingProps } from '@/types/interfaces/docs'
import { CheckCircle, Warning } from '@phosphor-icons/react'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useId } from 'react'
import { DASHBOARD_PLATFORM_KEY_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DocsSceneServerSending({ wide, saved, mark, step }: DocsSceneServerSendingProps) {
  const keyId = useId()

  return (
    <div className={DASHBOARD_SERVER_SENDING_FORM_CLASS}>
      {saved ? (
        <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
          {DASHBOARD_SERVER_SENDING_RUNNING[DASHBOARD_SERVER_SENDINGS.PLATFORM]?.()}
        </Notice>
      ) : (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_SERVER_SENDING_OFF()}
        </Notice>
      )}
      <DocsWalkthroughMark
        id={DOCS_SCENE_MARKS.SERVER_SENDING}
        mark={mark}
        step={step}
        className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
      >
        <DashboardServerSendingChoices
          value={DASHBOARD_SERVER_SENDINGS.PLATFORM}
          blocked={docsSendingBlocked()}
          disabled={false}
          onValueChange={() => undefined}
        />
      </DocsWalkthroughMark>
      <Field
        label={DASHBOARD_SERVER_SENDING_KEY_LABEL()}
        hint={saved ? DASHBOARD_SERVER_SENDING_KEY_SAVED() : DASHBOARD_SERVER_SENDING_KEY_NEW()}
        htmlFor={keyId}
        collapseError
      >
        <PasswordInput
          placeholder={DASHBOARD_PLATFORM_KEY_PLACEHOLDER()}
          id={keyId}
          name="platform-key"
          autoComplete="off"
          value=""
          onChange={() => undefined}
        />
      </Field>
      <Button
        type="button"
        variant={wide ? 'default' : 'outline'}
        className={wide ? undefined : DASHBOARD_SERVER_SENDING_SAVE_CLASS}
      >
        {DASHBOARD_SERVER_SENDING_SAVE()}
      </Button>
    </div>
  )
}
