import { PRODUCT_IMAGE } from '@repo/api/constants/product-config'
import type { ServerImageModes } from '#server/types/interfaces/server-image'

export const SERVER_IMAGE_MODES: ServerImageModes = {
  CHECK: 'check',
  PUBLISH: 'publish',
}

export const SERVER_IMAGE_BRANCH: string = 'origin/main'

export const SERVER_IMAGE_REMOTE: string = 'origin'

export const SERVER_IMAGE_REMOTE_BRANCH: string = 'main'

export const SERVER_IMAGE_DOCKERFILE: string = 'apps/server/deploy/Dockerfile'

export const SERVER_IMAGE_MANIFEST: string = 'apps/server/prebuild/package.json'

export const SERVER_IMAGE_PLATFORMS: string = 'linux/amd64,linux/arm64'

export const SERVER_IMAGE_PLATFORM_GAP: string = ','

export const SERVER_IMAGE_BUILDER_WORDS: string[] = ['docker', 'buildx', 'inspect', '--bootstrap']

export const SERVER_IMAGE_CHECK_TAG: string = 'check'

export const SERVER_IMAGE_LATEST_TAG: string = 'latest'

export const SERVER_IMAGE_CHECKED: string = `${PRODUCT_IMAGE}:${SERVER_IMAGE_CHECK_TAG}`

export const SERVER_IMAGE_ROOT_WORDS: string[] = ['git', 'rev-parse', '--show-toplevel']

export const SERVER_IMAGE_CHECK_TARGET: string[] = ['--load', '--tag', SERVER_IMAGE_CHECKED]

export const SERVER_IMAGE_START_WORDS: string[] = ['docker', 'run', '--rm', SERVER_IMAGE_CHECKED, 'version']

export const SERVER_IMAGE_LABEL_PREFIX: string = 'org.opencontainers.image.'

export const SERVER_IMAGE_USAGE: string[] = [
  'bun run image:check     build the image of the pushed main for this machine and start it once',
  'bun run image:publish   build it for amd64 and arm64 and push it with its version and latest, after a login to the registry',
]

export const SERVER_IMAGE_PUBLISHED: string =
  'That version is in the registry already. Raise the version of the server before you publish again.'

export const SERVER_IMAGE_BUILDER: string =
  'This builder cannot make both platforms. Run docker buildx create --use --name multi, and docker run --privileged --rm tonistiigi/binfmt --install all, then try again.'

export const SERVER_IMAGE_FAILED: string = 'The image did not build. Read the lines above.'

export const SERVER_IMAGE_PUSH_FAILED: string =
  'The image did not build, or the registry refused it. Read the lines above. A push answered with permission_denied needs a login whose token may write packages: run gh auth refresh -h github.com -s write:packages, then log in to ghcr.io again with gh auth token.'

export const SERVER_IMAGE_SILENT: string = 'The image built, and it did not start. Read the lines above.'
