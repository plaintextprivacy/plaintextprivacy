export const SKIP_LABEL: string
export const COMMENT_MARKER: string
export const spanishTwin: (path: string) => string | null
export const findOutOfSync: (
  changed: Array<{ status: string; path: string }>,
  twinExists: (path: string) => boolean
) => Array<{ english: string; spanish: string }>
export const buildComment: (
  outOfSync: Array<{ english: string; spanish: string }>,
  skipped: boolean
) => string
