import { DashboardAsk } from '@/components/dashboard/dashboard-ask'
import { DashboardAskButton } from '@/components/dashboard/dashboard-ask-button'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_ASK_SUGGESTIONS } from '@/constants/dashboard-live'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DOCS_SCENE_ASK_BAR_CLASS,
  DOCS_SCENE_ASK_CLASS,
  DOCS_SCENE_ASK_PANEL_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneAskAnswer, docsSceneAskChange, docsSceneAskFile } from '@/lib/docs-scenes'
import type { DesignSystemAskSession } from '@/types/interfaces/design-system-ask'
import type { DocsSceneAskProps } from '@/types/types/docs'
import { ShellStatusBar } from '@repo/ui/components/shell/shell-status-bar'
import { useMemo } from 'react'

export function DocsSceneAsk({ scene, mark, step }: DocsSceneAskProps) {
  const askSuggestions = useMemo(() => DASHBOARD_ASK_SUGGESTIONS(), [])
  const changing = scene === DOCS_SCENES.ASK_CHANGE
  const filing = scene === DOCS_SCENES.ASK_FILE
  const entries = useMemo(
    () =>
      changing
        ? docsSceneAskChange()
        : filing
          ? docsSceneAskFile()
          : scene === DOCS_SCENES.ASK_ANSWER
            ? docsSceneAskAnswer()
            : [],
    [changing, filing, scene],
  )
  const session: DesignSystemAskSession = {
    entries,
    busy: false,
    history: [],
    ask: () => undefined,
    pick: () => undefined,
    confirm: () => undefined,
    dismiss: () => undefined,
    reset: () => undefined,
    open: () => undefined,
  }

  return (
    <DocsSceneWindow scene={scene}>
      <div className={DOCS_SCENE_ASK_CLASS}>
        <div className={DOCS_SCENE_ASK_PANEL_CLASS}>
          <DashboardAsk
            session={session}
            autoFocus={false}
            context={DASHBOARD_PAGE_TITLES[
              changing
                ? DASHBOARD_SCREENS.API_KEYS
                : filing
                  ? DASHBOARD_SCREENS.AUDIENCES
                  : DASHBOARD_SCREENS.DOMAINS
            ]?.()}
            suggestions={askSuggestions}
            attachable
            onClose={() => undefined}
            wrapAnswer={(_entry, answer) => (
              <DocsWalkthroughMark
                id={DOCS_SCENE_MARKS.ASK_ANSWER}
                mark={mark}
                step={step}
                className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
              >
                {answer}
              </DocsWalkthroughMark>
            )}
          />
        </div>
        <ShellStatusBar className={DOCS_SCENE_ASK_BAR_CLASS}>
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.ASK} mark={mark} step={step}>
            <DashboardAskButton asking onAsk={() => undefined} />
          </DocsWalkthroughMark>
        </ShellStatusBar>
      </div>
    </DocsSceneWindow>
  )
}
