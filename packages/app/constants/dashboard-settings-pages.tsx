import type { DesignSystemSettingsDocumentGroup } from '@/types/interfaces/dashboard-settings-pages'

export const DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS: string[] = [
  '#0a0a0b',
  '#0090ff',
  '#30a46c',
  '#9e77ed',
  '#e5484d',
  '#f76b15',
]

export const DESIGN_SYSTEM_UNSUBSCRIBE_REASONS: string[] = [
  'I get too many emails',
  'The content is not for me',
  'I never signed up',
  'Something else',
]

export const DESIGN_SYSTEM_SETTINGS_DOCUMENT_GROUPS: DesignSystemSettingsDocumentGroup[] = [
  {
    id: 'legal',
    title: 'Legal',
    description: 'What you agree to, and what we agree to do with your data.',
    documents: [
      {
        id: 'dpa',
        name: 'Data processing agreement',
        file: 'data-processing-agreement.pdf',
        detail: 'PDF, 312 KB',
        updated: '4 Nov 2026',
      },
      {
        id: 'terms',
        name: 'Terms of service',
        file: 'terms-of-service.pdf',
        detail: 'PDF, 188 KB',
        updated: '4 Nov 2026',
      },
      {
        id: 'privacy',
        name: 'Privacy policy',
        file: 'privacy-policy.pdf',
        detail: 'PDF, 164 KB',
        updated: '4 Nov 2026',
      },
      {
        id: 'subprocessors',
        name: 'Sub-processors',
        file: 'sub-processors.csv',
        detail: 'CSV, 4 KB',
        updated: '18 Nov 2026',
      },
    ],
  },
  {
    id: 'security',
    title: 'Security',
    description: 'For your own review, or the one your customers ask you for.',
    documents: [
      {
        id: 'overview',
        name: 'Security overview',
        file: 'security-overview.pdf',
        detail: 'PDF, 1.2 MB',
        updated: '21 Oct 2026',
      },
      {
        id: 'audit',
        name: 'Independent audit report',
        file: 'audit-report.pdf',
        detail: 'PDF, shared under a confidentiality agreement',
        updated: '2 Sep 2026',
        onRequest: true,
      },
      {
        id: 'pentest',
        name: 'Penetration test summary',
        file: 'penetration-test-summary.pdf',
        detail: 'PDF, shared under a confidentiality agreement',
        updated: '15 Aug 2026',
        onRequest: true,
      },
    ],
  },
  {
    id: 'accounting',
    title: 'Accounting',
    description: 'What your finance team needs to pay us and file it.',
    documents: [
      {
        id: 'tax',
        name: 'Tax form',
        file: 'tax-form.pdf',
        detail: 'PDF, 96 KB',
        updated: '6 Jan 2026',
      },
      {
        id: 'bank',
        name: 'Bank details for wire transfers',
        file: 'bank-details.pdf',
        detail: 'PDF, 72 KB',
        updated: '6 Jan 2026',
      },
    ],
  },
]
