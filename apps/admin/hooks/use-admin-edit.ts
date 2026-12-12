import { ADMIN_FIELD_PROBLEMS } from '@/constants/admin-labels'
import { AdminEditRefused, AdminSignedOut, adminEditOf } from '@/lib/admin-data'
import { adminReachText } from '@/lib/admin-out-of-reach'
import type { AdminEditOptions, AdminEditState } from '@/types/interfaces/admin-data'
import { ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function useAdminEdit<Body, Edit>({
  send,
  queryKey,
  fields,
  savedTitle = () => m['admin.edit.savedTitle'](),
  savedDescription = () => m['admin.edit.savedDescription'](),
}: AdminEditOptions<Body, Edit>): AdminEditState<Edit> {
  const client = useQueryClient()
  const [problems, setProblems] = useState<Record<string, string>>({})

  const refused = (error: Error): void => {
    if (error instanceof AdminSignedOut) return
    if (!(error instanceof AdminEditRefused)) {
      toast.error(m['admin.edit.failedTitle'](), { description: adminReachText(error) })
      return
    }
    const { code, text, field } = error.refusal
    if (code === ADMIN_ERROR_CODES.ADMIN_CONFLICT) {
      void client.invalidateQueries({ queryKey })
      toast.error(m['admin.edit.conflictTitle'](), {
        description: m['admin.edit.conflictDescription'](),
      })
      return
    }
    if (field && fields.includes(field)) {
      const problem = Object.hasOwn(ADMIN_FIELD_PROBLEMS, field) ? ADMIN_FIELD_PROBLEMS[field] : undefined
      const refusedInput = code === ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST && problem
      setProblems({ [field]: refusedInput ? problem() : text })
      return
    }
    toast.error(m['admin.edit.failedTitle'](), { description: text })
  }

  const mutation = useMutation({
    mutationFn: (edit: Edit) => adminEditOf(send(edit)),
    onSuccess: (body) => {
      setProblems({})
      client.setQueryData(queryKey, body)
      toast.success(savedTitle(), { description: savedDescription() })
    },
    onError: refused,
  })

  return {
    save: mutation.mutate,
    saving: mutation.isPending,
    problems,
    clear: (field) => {
      if (!problems[field]) return
      setProblems(({ [field]: _gone, ...rest }) => rest)
    },
  }
}
