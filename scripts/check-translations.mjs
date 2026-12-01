// Fails a pull request when an English guide (or the guide list / resources
// data) is edited but its existing Spanish version is not. A maintainer can
// override with the `skip-translation` label. Run by
// .github/workflows/translation-check.yml.
import { execFileSync } from 'node:child_process'
import { existsSync, writeFileSync, appendFileSync } from 'node:fs'
import { SKIP_LABEL, findOutOfSync, buildComment } from './translationCheck.mjs'

const { BASE_SHA, HEAD_SHA, LABELS = '[]', GITHUB_STEP_SUMMARY } = process.env
if (!BASE_SHA || !HEAD_SHA) {
  console.error('BASE_SHA and HEAD_SHA are required')
  process.exit(2)
}

const diff = execFileSync(
    'git',
    ['diff', '--name-status', '--no-renames', `${BASE_SHA}...${HEAD_SHA}`],
    {
      encoding: 'utf8'
    }
)
const changed = diff
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split('\t')
      return { status: status[0], path: rest.join('\t') }
    })

const outOfSync = findOutOfSync(changed, (path) => existsSync(path))
const skipped = JSON.parse(LABELS).includes(SKIP_LABEL)

if (outOfSync.length === 0) {
  console.log('Translation check: nothing to update.')
  process.exit(0)
}

const comment = buildComment(outOfSync, skipped)
writeFileSync('translation-comment.md', comment)
if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${comment}\n`)

for (const o of outOfSync) {
  const level = skipped ? 'warning' : 'error'
  console.log(`::${level} file=${o.english}::Spanish version ${o.spanish} was not updated`)
}

if (skipped) {
  console.log(`'${SKIP_LABEL}' label set: not blocking.`)
  process.exit(0)
}
process.exit(1)