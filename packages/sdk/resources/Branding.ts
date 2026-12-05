import type {
    BrandImageOptions,
    BrandImageVariant,
    BrandingResource,
    BrandingUpdate,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const ImageType = (data: RawBody, options: BrandImageOptions): string | undefined => {
    if (options.contentType) return options.contentType

    return typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined
}

const Branding = (transport: Transport) => ({
    get: (options: RequestScope = {}): Promise<BrandingResource> =>
        transport.request<BrandingResource>(API_PATHS.BRANDING, { signal: options.signal, apiKey: options.apiKey }),

    update: (body: BrandingUpdate, options: RequestScope = {}): Promise<BrandingResource> =>
        transport.request<BrandingResource>(API_PATHS.BRANDING, {
            method: HTTP_METHODS.PATCH,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    uploadImage: (variant: BrandImageVariant, data: RawBody, options: BrandImageOptions = {}): Promise<BrandingResource> =>
        transport.request<BrandingResource>(RequestPath(API_PATHS.BRANDING_IMAGE, { variant }), {
            method: HTTP_METHODS.PUT,
            query: CropQuery(options.crop),
            raw: data,
            contentType: ImageType(data, options),
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeImage: (variant: BrandImageVariant, options: RequestScope = {}): Promise<BrandingResource> =>
        transport.request<BrandingResource>(RequestPath(API_PATHS.BRANDING_IMAGE, { variant }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Branding