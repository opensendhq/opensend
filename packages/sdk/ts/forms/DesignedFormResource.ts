import type { FormDesignResult } from '@/ts/forms/FormDesignResult'
import type { FormDetailResource } from '@/ts/forms/FormDetailResource'

export type DesignedFormResource = FormDetailResource & {
    design: FormDesignResult
}