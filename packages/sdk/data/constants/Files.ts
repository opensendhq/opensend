export interface FileSorts {
  NEWEST: 'newest'
  OLDEST: 'oldest'
  LARGEST: 'largest'
  NAME: 'name'
}

export const FILE_SORTS: FileSorts = {
    NEWEST: 'newest',
    OLDEST: 'oldest',
    LARGEST: 'largest',
    NAME: 'name'
}

export interface FileKinds {
  IMAGE: 'image'
  PDF: 'pdf'
  AUDIO: 'audio'
  VIDEO: 'video'
  TEXT: 'text'
}

export const FILE_KINDS: FileKinds = {
    IMAGE: 'image',
    PDF: 'pdf',
    AUDIO: 'audio',
    VIDEO: 'video',
    TEXT: 'text'
}

export interface FileDirections {
  INBOUND: 'inbound'
  OUTBOUND: 'outbound'
  UPLOADED: 'uploaded'
}

export const FILE_DIRECTIONS: FileDirections = {
    INBOUND: 'inbound',
    OUTBOUND: 'outbound',
    UPLOADED: 'uploaded'
}

export interface FileUsages {
    RECEIVED: 'received'
    SENT: 'sent'
    LINKED: 'linked'
    SCHEDULED: 'scheduled'
}

export type FileUsage = FileUsages[keyof FileUsages]

export const FILE_USAGES: FileUsages = {
    RECEIVED: 'received',
    SENT: 'sent',
    LINKED: 'linked',
    SCHEDULED: 'scheduled'
}

export interface FileVisibilities {
    PUBLIC: 'public'
    PRIVATE: 'private'
}

export type FileVisibility = FileVisibilities[keyof FileVisibilities]

export const FILE_VISIBILITIES: FileVisibilities = {
    PUBLIC: 'public',
    PRIVATE: 'private'
}