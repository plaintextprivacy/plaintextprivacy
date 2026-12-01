/**
 * Logic for the translation check (scripts/check-translations.mjs, run by
 * .github/workflows/translation-check.yml). Kept free of git/fs calls so it can
 * be unit tested.
 */

export const SKIP_LABEL = 'skip-translation'
export const COMMENT_MARKER = '<!-- translation-check -->'

/** english file -> its Spanish twin, or null when the file has no twin by convention */
export const spanishTwin = (path) => {
  const guide = path.match(/^src\/data\/guides\/([^/]+\.json)$/)
  if (guide) return `src/data/guides-es/${guide[1]}`
  if (path === 'src/data/index.json') return 'src/data/index.es.json'
  if (path === 'src/data/resources.json') return 'src/data/resources.es.json'
  return null
}

/**
 * changed: [{ status: 'A' | 'M' | 'D' | 'R' ..., path }] from the pull request.
 * twinExists: (path) => boolean, whether the Spanish file exists in the PR.
 * Returns the english files that were edited while their existing Spanish twin was not.
 * Newly added english files have no Spanish version yet, and deleted ones need none.
 */
export const findOutOfSync = (changed, twinExists) => {
  const touched = new Set(changed.map((c) => c.path))
  const out = []
  for (const { status, path } of changed) {
    if (status === 'A' || status === 'D') continue
    const twin = spanishTwin(path)
    if (twin && twinExists(twin) && !touched.has(twin)) out.push({ english: path, spanish: twin })
  }
  return out
}

export const buildComment = (outOfSync, skipped) => {
  const rows = outOfSync.map((o) => `- \`${o.english}\` → update \`${o.spanish}\``).join('\n')
  const intro =
      'This pull request changes English content that already has a Spanish version, but the Spanish file was not changed:'
  const todo = skipped
      ? `The \`${SKIP_LABEL}\` label is set, so this won't block the merge. The Spanish files above still need a follow-up update.`
      : [
        'Please update the Spanish file(s) so they match, or ask a maintainer to add the',
        `\`${SKIP_LABEL}\` label if the change doesn't affect the Spanish text (a typo in a URL, say) or if the Spanish update will follow in a separate PR.`,
        'Translation conventions are in the README under "Translations".'
      ].join(' ')
  return `${COMMENT_MARKER}\n**Spanish version out of date**\n\n${intro}\n\n${rows}\n\n${todo}\n`
}