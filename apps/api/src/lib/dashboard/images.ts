import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_CONTENT_TYPE_HEADER } from '#api/constants/dashboard'
import {
  DASHBOARD_ATTACHMENT_NAME,
  DASHBOARD_ATTACHMENT_NAME_MAX,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_FILE_HEADERS,
  DASHBOARD_IMAGE_HOSTED_MESSAGE,
  DASHBOARD_IMAGE_LEASE_MS,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
  DASHBOARD_IMAGE_NAME_MESSAGE,
  DASHBOARD_IMAGE_ORIGINS,
  DASHBOARD_IMAGE_SAMPLE_CONTENT,
  DASHBOARD_IMAGE_SAMPLE_ID,
  DASHBOARD_IMAGE_SAMPLE_NAME,
  DASHBOARD_IMAGE_SAMPLE_URL,
  DASHBOARD_IMAGE_STATUSES,
  DASHBOARD_IMAGE_TYPES,
  DASHBOARD_IMAGE_URL_MAX,
} from '#api/constants/dashboard-images'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import {
  copyImage,
  hostedAddress,
  hostedPrefix,
  imageHostOf,
  imageIdOf,
  imageOriginOf,
  pendingImage,
  servedImage,
  storedImage,
  uploadIdOf,
  uploadedImage,
} from '#api/lib/dashboard/image-rows'
import { uploadedImageOf } from '#api/lib/dashboard/image-upload'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { byId, dashboardTime, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { storageFreed, storageKept, storageRoomOf } from '#api/lib/dashboard/storage'
import type { DashboardContext, DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardImageRow } from '#api/types/interfaces/dashboard-images'
import { z } from 'zod'

export const imageView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.IMAGE),
  id: z.string().describe('The id of the image.'),
  url: z
    .string()
    .nullable()
    .describe(
      'The address the image is served at. Emails link it in place of `source` when the image was copied, and it is the address to write in an email when the image was uploaded. `null` until the image is `ready`.',
    ),
  source: z
    .string()
    .describe(
      'Where the image came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded.',
    ),
  origin: z
    .nativeEnum({ ...DASHBOARD_IMAGE_ORIGINS })
    .describe(
      'How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file.',
    ),
  status: z
    .nativeEnum({ ...DASHBOARD_IMAGE_STATUSES })
    .describe(
      '`pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once.',
    ),
  type: z
    .nativeEnum({ ...DASHBOARD_IMAGE_TYPES })
    .nullable()
    .describe(
      'The media type of the image: `image/png`, `image/jpeg`, `image/gif` or `image/webp`. `null` until it is `ready`.',
    ),
  size: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .describe('The size of the image in bytes, or `null` until it is `ready`.'),
  reason: z
    .string()
    .nullable()
    .describe('Why the last try to copy it did not work, in words, or `null`.'),
  createdAt: dashboardTime.describe('When the image was first seen.'),
  updatedAt: dashboardTime.describe('When it was last copied or tried.'),
})

export const imageListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_IMAGE_STATUSES })
    .optional()
    .describe('Only images in this state: `pending`, `ready` or `failed`.'),
})

export const imageAddInput = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_IMAGE_URL_MAX)
    .describe(
      `The public \`https://\` address of the image: a PNG, JPEG, GIF or WebP file of ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at most.`,
    ),
})

export const imageUploadInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_ATTACHMENT_NAME_MAX)
    .regex(DASHBOARD_ATTACHMENT_NAME)
    .refine((name) => publicAddressOf(name) === null, DASHBOARD_IMAGE_NAME_MESSAGE)
    .describe(
      'The name of the file, such as `logo.png`. The image is listed and found by it. What kind of image it is, is read from the file itself, never from the name.',
    ),
  content: z
    .string()
    .min(1)
    .describe(
      `The file itself, encoded as Base64 with no \`data:\` prefix: a PNG, JPEG, GIF or WebP image of ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at most.`,
    ),
})

export const imageViewOf = (
  ports: DashboardPorts,
  row: DashboardImageRow,
): z.input<typeof imageView> => {
  const host = imageHostOf(ports)
  const copied = row.status === DASHBOARD_IMAGE_STATUSES.READY
  return {
    object: DASHBOARD_OBJECTS.IMAGE,
    id: row.id,
    url: host && copied && row.key ? hostedAddress(host.origin, row.key) : null,
    source: row.source,
    origin: imageOriginOf(row),
    status: row.status,
    type: row.type,
    size: row.size,
    reason: row.reason,
    createdAt: isoOf(row.createdAt),
    updatedAt: isoOf(row.updatedAt),
  }
}

const imageOf = async (context: DashboardContext, id: string): Promise<DashboardImageRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.IMAGES, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.IMAGE, id)
  return row
}

export const listImages = (context: DashboardContext, input: z.output<typeof imageListInput>) =>
  pageOf(context, DASHBOARD_COLLECTIONS.IMAGES, input, { status: input.status }, (row) =>
    imageViewOf(context.ports, row),
  )

export const getImage = async (context: DashboardContext, input: z.output<typeof byId>) =>
  imageViewOf(context.ports, await imageOf(context, input.id))

export const addImage = async (
  context: DashboardContext,
  input: z.output<typeof imageAddInput>,
) => {
  const { store, ports, actor } = context
  const host = imageHostOf(ports)
  if (!host) throw refused(DASHBOARD_REFUSALS.IMAGES_OFF)
  if (input.url.startsWith(hostedPrefix(host.origin))) {
    throw invalidBecause(DASHBOARD_IMAGE_HOSTED_MESSAGE)
  }
  if (!publicAddressOf(input.url)) throw refused(DASHBOARD_REFUSALS.IMAGE_URL)
  const id = await imageIdOf(ports, actor.workspaceId, input.url)
  const now = ports.now()
  const held = now + DASHBOARD_IMAGE_LEASE_MS
  const fresh: DashboardImageRow = {
    ...pendingImage(actor.workspaceId, id, input.url, now),
    dueAt: held,
  }
  const made = await store.insert(DASHBOARD_COLLECTIONS.IMAGES, fresh)
  const known = made ? null : await store.get(DASHBOARD_COLLECTIONS.IMAGES, actor.workspaceId, id)
  if (known?.status === DASHBOARD_IMAGE_STATUSES.READY) return imageViewOf(ports, known)
  if (known) {
    await store.adjust(DASHBOARD_COLLECTIONS.IMAGES, known.workspaceId, known.id, {
      at: now,
      set: { dueAt: held },
    })
  } else if (!made) {
    await store.put(DASHBOARD_COLLECTIONS.IMAGES, fresh)
  }
  return imageViewOf(ports, await copyImage(store, ports, host, known ?? fresh, true))
}

export const uploadImage = async (
  context: DashboardContext,
  input: z.output<typeof imageUploadInput>,
) => {
  const { store, ports, actor } = context
  const host = imageHostOf(ports)
  if (!host) throw refused(DASHBOARD_REFUSALS.IMAGES_OFF)
  const file = uploadedImageOf(input.content)
  const id = await uploadIdOf(ports, actor.workspaceId, file.binary)
  const known = await store.get(DASHBOARD_COLLECTIONS.IMAGES, actor.workspaceId, id)
  if (known) return imageViewOf(ports, known)
  const room = await storageRoomOf(store, ports.now(), actor.workspaceId)
  if (file.bytes.byteLength > room) throw refused(DASHBOARD_REFUSALS.STORAGE_FULL)
  const kept = await storedImage(host, id, file.type, file.bytes)
  await storageKept(store, ports.now(), actor.workspaceId, { id, key: kept.key, size: kept.size })
  const fresh = uploadedImage(actor.workspaceId, id, input.name, kept, ports.now())
  const made = await store.insert(DASHBOARD_COLLECTIONS.IMAGES, fresh)
  const row = made
    ? fresh
    : await store.get(DASHBOARD_COLLECTIONS.IMAGES, actor.workspaceId, id)
  return imageViewOf(ports, row ?? fresh)
}

export const removeImage = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await imageOf(context, input.id)
  if (row.key) await context.ports.files?.remove([row.key])
  await context.store.remove(DASHBOARD_COLLECTIONS.IMAGES, row.workspaceId, row.id)
  await storageFreed(context.store, context.ports.now(), row.workspaceId, [row.id])
  return removedOf(DASHBOARD_OBJECTS.IMAGE, row.id)
}

export const fileResponse = async (ports: DashboardPorts, key: string): Promise<Response> => {
  const file = await servedImage(ports, key)
  if (!file) throw notFound(DASHBOARD_OBJECTS.IMAGE, key)
  return new Response(file.body, {
    headers: { ...DASHBOARD_FILE_HEADERS, [DASHBOARD_CONTENT_TYPE_HEADER]: file.type },
  })
}

export const imagesAdd = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMAGES,
  call: DASHBOARD_CALLS.ADD,
  title: 'Add image',
  description:
    'Copies the image at an address and answers with where the copy is served. Emails then link the copy in place of that address. The same address twice answers with the copy that is there, and an image that failed is tried again. A copy counts toward the storage of the plan: when that is full, no copy is made, the image fails with that reason and emails link it where it is.',
  ask: 'Copy the logo at cdn.example.com/logo.png.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.IMAGES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_IMAGES },
  input: imageAddInput,
  output: imageView,
  sample: { url: DASHBOARD_IMAGE_SAMPLE_URL },
  run: addImage,
})

export const imagesUpload = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMAGES,
  call: DASHBOARD_CALLS.UPLOAD,
  title: 'Upload image',
  description: `Stores an image file and answers with the address it is served at, which is the address to write in an email. It takes a PNG, JPEG, GIF or WebP file of ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at most, sent as Base64, and reads the kind from the file itself. The same file twice answers with the image that is there. It counts toward the storage of the plan, and is refused with \`storage_full\` when the file does not fit.`,
  ask: 'Upload this picture as logo.png.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.IMAGES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_IMAGE_UPLOAD },
  input: imageUploadInput,
  output: imageView,
  sample: { name: DASHBOARD_IMAGE_SAMPLE_NAME, content: DASHBOARD_IMAGE_SAMPLE_CONTENT },
  run: uploadImage,
})

export const imagesList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMAGES,
  call: DASHBOARD_CALLS.LIST,
  title: 'List images',
  description:
    'The images of the workspace, copied from an address or uploaded, newest first, by status and search.',
  ask: 'Which images could not be copied?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.IMAGES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_IMAGES },
  input: imageListInput,
  output: listOf(imageView),
  sample: { status: DASHBOARD_IMAGE_STATUSES.READY },
  run: listImages,
})

export const imagesGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMAGES,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve image',
  description: 'One image: where it came from, whether it is ready and where it is served.',
  ask: 'Was the logo copied?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.IMAGES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_IMAGE },
  input: byId,
  output: imageView,
  sample: { id: DASHBOARD_IMAGE_SAMPLE_ID },
  run: getImage,
})

export const imagesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMAGES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete image',
  description:
    'Deletes the stored file, frees the storage it took and forgets the image. Emails that were already sent stop showing it, because they link that file. A copied image that a template or a broadcast still uses is copied again the next time that one is saved. An uploaded image has no address to copy it from: it comes back, at the same address, when the same file is uploaded again.',
  ask: 'Delete the copy of the old logo.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.IMAGES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_IMAGE },
  input: byId,
  output: removedView,
  sample: { id: DASHBOARD_IMAGE_SAMPLE_ID },
  run: removeImage,
})
