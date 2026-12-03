export interface ContentEntry {
  path: string
  title: string
  summary: string
  tags: string[]
  ageGroups: string[]
  level: 'basic' | 'intermediate' | 'advanced'
  updatedAt: string
  related: string[]
  category?: string
}

export type ContentSectionKey =
  'methodologies' | 'exercises' | 'tactics' | 'teaching' | 'matchSituations' | 'glossary'
