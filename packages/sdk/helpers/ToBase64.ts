import { BASE64_CHUNK_SIZE } from '@/data/runtime'

const ToBase64 = (bytes: Uint8Array | ArrayBuffer): string => {
    const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)

    let binary = ''

    for (let offset = 0; offset < view.length; offset += BASE64_CHUNK_SIZE) {
        binary += String.fromCharCode(...view.subarray(offset, offset + BASE64_CHUNK_SIZE))
    }

    return btoa(binary)
}

export default ToBase64