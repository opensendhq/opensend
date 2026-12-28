import type { DashboardLetterQuestionState } from '@/types/interfaces/dashboard-composer'
import type { DashboardLetterQuestion } from '@/types/interfaces/dashboard-letter'
import type { DashboardLetterLoss } from '@/types/types/dashboard-letter'
import { useRef, useState } from 'react'

export function useDashboardLetterQuestion(): DashboardLetterQuestionState {
  const [question, setQuestion] = useState<DashboardLetterQuestion | null>(null)
  const open = useRef<DashboardLetterQuestion | null>(null)

  return {
    question,
    ask: (loss: DashboardLetterLoss) => {
      open.current?.answer(false)
      return new Promise<boolean>((resolve) => {
        const asked: DashboardLetterQuestion = {
          loss,
          answer: (goes) => {
            open.current = null
            setQuestion(null)
            resolve(goes)
          },
        }
        open.current = asked
        setQuestion(asked)
      })
    },
  }
}
