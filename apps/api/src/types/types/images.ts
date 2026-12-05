import type { IMAGE_CONTAINERS, IMAGE_MIME_TYPE_ALIASES, IMAGE_MIME_TYPES, IMAGE_OUTPUT_MODES } from '#api/constants/images'
import type {
  ImageCropShapes,
  ImageHeader,
  ImagePreflightProblems,
  ImageUploadKinds,
} from '#api/types/interfaces/images'

export type ImageContainer = (typeof IMAGE_CONTAINERS)[keyof typeof IMAGE_CONTAINERS]

export type ImageCropShape = ImageCropShapes[keyof ImageCropShapes]

export type ImagePreflightProblem = ImagePreflightProblems[keyof ImagePreflightProblems]

export type ImagePreflight =
  | { ok: true; type: ImageMimeType; header: ImageHeader | null }
  | { ok: false; problem: ImagePreflightProblem }

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[keyof typeof IMAGE_MIME_TYPES]

export type ImageMimeTypeAlias =
  (typeof IMAGE_MIME_TYPE_ALIASES)[keyof typeof IMAGE_MIME_TYPE_ALIASES]

export type ImageUploadKind = ImageUploadKinds[keyof ImageUploadKinds]

export type ImageOutputMode = (typeof IMAGE_OUTPUT_MODES)[keyof typeof IMAGE_OUTPUT_MODES]
