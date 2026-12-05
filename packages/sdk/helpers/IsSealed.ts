import type { MessageResource } from '@/ts'

import { SEALED_ENCRYPTION_FORMATS } from '@/data/runtime'

const IsSealed = (message: Pick<MessageResource, 'encryption'>): boolean =>
    !!message.encryption && SEALED_ENCRYPTION_FORMATS.includes(message.encryption.format)

export default IsSealed