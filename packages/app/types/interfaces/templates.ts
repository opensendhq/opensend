import type { TemplateCodeFace } from '@/types/types/templates'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import type { Language } from '@repo/ui/types/types/docs'
import type { ReactNode } from 'react'

export interface TemplateDevices {
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface TemplateCodeFaces {
  HTML: 'html'
  REACT: 'react'
  TEXT: 'text'
}

export interface TemplateCodeFaceSpec {
  label: () => string
  mark: string
  language: Language
  fence: string
  suffix: string
  type: string
}

export interface TemplateCodePart {
  name: (title: string) => string
  language: string
}

export interface TemplateNotes {
  when: string
  points: string[]
  subjects: string[]
  leaveOut: string
}

export interface TemplateView {
  look: string
  face: TemplateCodeFace
  changeLook: (look: string) => void
  changeFace: (face: string) => void
}

export interface TemplateThumbProps {
  id: string
  name: string
}

export interface TemplateCardProps {
  template: DashboardSiteTemplate
}

export interface TemplateGridProps {
  templates: DashboardSiteTemplate[]
  className?: string
}

export interface TemplateDetailProps {
  template: DashboardSiteTemplate
}

export interface TemplateNotesCellProps {
  title: string
  children: ReactNode
}

export interface TemplateLooksProps {
  look: string
  onLookChange: (look: string) => void
}

export interface TemplatePreviewProps {
  template: DashboardSiteTemplate
  look: string
  onLookChange: (look: string) => void
}

export interface TemplateLookProps {
  template: DashboardSiteTemplate
  look: string
}

export interface TemplateVariableNameProps {
  name: string
}

export interface TemplateCodeProps {
  template: DashboardSiteTemplate
  view: TemplateView
}

export interface TemplateCodeActionsProps {
  code: string
  face: TemplateCodeFace
  file: string
}

export interface TemplatesIndexPageProps {
  category?: string
}
