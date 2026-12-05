import type { SdkPackage } from '@/ts/packages/SdkPackage'

export type NamespaceManifestEntry = {
    key: string
    accessor: string
    title: string
    slug: string
    description: string
    package: SdkPackage
}
