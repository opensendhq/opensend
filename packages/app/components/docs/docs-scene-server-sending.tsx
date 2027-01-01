import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_SERVER_SENDING_BY_DEFAULT,
  DASHBOARD_SERVER_SENDING_FORM_CLASS,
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
import { CheckCircle, Info } from '@phosphor-icons/react'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { STATUS_TONES } from '@repo/ui/constants/ui'

export function DocsSceneServerSending({ wide, mark, step }: DocsSceneServerSendingProps) {
  return (
    <div className={DASHBOARD_SERVER_SENDING_FORM_CLASS}>
      <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
        {DASHBOARD_SERVER_SENDING_RUNNING[DASHBOARD_SERVER_SENDINGS.ENGINE]()}
      </Notice>
      <DocsWalkthroughMark
        id={DOCS_SCENE_MARKS.SERVER_SENDING}
        mark={mark}
        step={step}
        className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
      >
        <DashboardServerSendingChoices
          value={DASHBOARD_SERVER_SENDINGS.ENGINE}
          blocked={docsSendingBlocked()}
          disabled={false}
          onValueChange={() => undefined}
        />
      </DocsWalkthroughMark>
      <Notice icon={Info}>{DASHBOARD_SERVER_SENDING_BY_DEFAULT()}</Notice>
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
