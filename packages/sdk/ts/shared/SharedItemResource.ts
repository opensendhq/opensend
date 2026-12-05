import type { ShareKind } from '@/ts/sharelinks/ShareKind'
import type { SharedAutomation } from '@/ts/shared/SharedAutomation'
import type { SharedForm } from '@/ts/shared/SharedForm'
import type { SharedTemplate } from '@/ts/shared/SharedTemplate'

export type SharedItemResource = {
    object: 'shared_item'
    kind: ShareKind
    token: string
    name: string
    description: string | null
    workspaceName: string
    copyable: boolean
    sharedAt: string
    template: SharedTemplate | null
    form: SharedForm | null
    automation: SharedAutomation | null
}