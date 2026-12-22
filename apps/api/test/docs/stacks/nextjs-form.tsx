'use client'

import { useActionState } from 'react'
import { askQuestion } from './actions'

export function QuestionForm() {
  const [answer, ask, asking] = useActionState(askQuestion, '')

  return (
    <form action={ask}>
      <input name="email" type="email" placeholder="ada@example.com" required />
      <textarea name="question" placeholder="What would you like to know?" required />
      <button disabled={asking}>Send</button>
      <p role="status">{answer}</p>
    </form>
  )
}
