import type {
  TemplateCodeFaces,
  TemplateDevices,
  TemplateNotes,
} from '@/types/interfaces/templates'

export type TemplateDevice = TemplateDevices[keyof TemplateDevices]

export type TemplateCodeFace = TemplateCodeFaces[keyof TemplateCodeFaces]

export type TemplateNotesBook = Record<string, TemplateNotes>

export type TemplateNotesLoader = () => Promise<TemplateNotesBook>
