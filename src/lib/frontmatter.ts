/**
 * Reads the frontmatter block at the top of a blog post and checks it
 *
 * This file must stay free of imports: the Vite plugin in vite/markdownPosts.ts
 * loads it while vite.config.ts is still being evaluated, before the '@' alias exists
 *
 * A post looks like this:
 *
 *   ---
 *   title: "Why I stopped using SMS for two-factor codes"
 *   description: One or two sentences for search results and link previews.
 *   date: 2026-12-14
 *   updated: 2027-01-03        (optional; defaults to the newest entry in "updates")
 *   updates: ["2027-01-03 | Fixed the price in the second paragraph."]   (optional)
 *   tags: [mfa, sim-swapping]  (optional)
 *   draft: true                (optional, drafts never ship to production)
 *   ---
 *
 *   The post itself, in Markdown.
 *
 * Only the simple "key: value" form is supported (no nested YAML), and any key
 * that isn't listed above is an error, so a typo like "discription" fails the
 * build instead of quietly producing a post with no description
 */

/** one dated note shown under a post, for a correction or a change worth telling readers about */
export interface PostUpdate {
  /** YYYY-MM-DD */
  date: string
  /** what changed; may use [links](https://example.org), *emphasis* and **bold** */
  text: string
}

export interface PostMeta {
  /** the file name without .md; also the url: /blog/<slug> */
  slug: string
  title: string
  description: string
  /** YYYY-MM-DD */
  date: string
  /** YYYY-MM-DD, set when a published post is revised */
  updated?: string
  /** dated notes about changes, oldest first */
  updates?: PostUpdate[]
  tags: string[]
  draft: boolean
  readingMinutes: number
}

const KNOWN_KEYS = ['title', 'description', 'date', 'updated', 'updates', 'tags', 'draft'] as const

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const WORDS_PER_MINUTE = 200

export const isValidSlug = (slug: string): boolean => SLUG.test(slug)

/** true for a real calendar date written as YYYY-MM-DD ("2026-02-30" is not one) */
export const isIsoDate = (value: string): boolean => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return false
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(Date.UTC(year, month - 1, day))
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day
}

export const readingMinutes = (body: string): number => {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

type Value = string | boolean | string[]

const unquote = (raw: string): string => {
  const first = raw[0]
  if ((first === '"' || first === "'") && raw.length >= 2 && raw.endsWith(first)) {
    const inner = raw.slice(1, -1)
    return first === '"'
      ? inner.replace(/\\(["\\nt])/g, (_, c: string) => (c === 'n' ? '\n' : c === 't' ? '\t' : c))
      : inner.replace(/''/g, "'")
  }
  return raw
}

/** split "a, 'b, c', d" on the commas that are outside quotes */
const splitList = (inner: string): string[] => {
  const items: string[] = []
  let current = ''
  let quote: string | null = null
  for (const ch of inner) {
    if (quote) {
      if (ch === quote) quote = null
      current += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
    } else if (ch === ',') {
      items.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  items.push(current)
  return items.map((s) => unquote(s.trim())).filter((s) => s !== '')
}

const parseValue = (raw: string): Value => {
  const value = raw.trim()
  if (value === 'true') return true
  if (value === 'false') return false
  if (value.startsWith('[') && value.endsWith(']')) return splitList(value.slice(1, -1))
  return unquote(value)
}

export interface SplitPost {
  data: Record<string, Value>
  body: string
}

/** separate the frontmatter block from the Markdown body and read its key: value lines */
export const splitFrontmatter = (raw: string): SplitPost => {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text)
  if (!match) throw new Error('missing frontmatter: the file must start with a --- block')

  const data: Record<string, Value> = {}
  match[1].split('\n').forEach((line, i) => {
    if (line.trim() === '' || line.trim().startsWith('#')) return
    const kv = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/.exec(line)
    if (!kv) throw new Error(`frontmatter line ${i + 1} isn't "key: value": ${line}`)
    const [, key, value] = kv
    if (key in data) throw new Error(`frontmatter key "${key}" appears twice`)
    data[key] = parseValue(value)
  })

  return { data, body: text.slice(match[0].length).replace(/^\n+/, '') }
}

const requireString = (data: Record<string, Value>, key: string): string => {
  const value = data[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`frontmatter "${key}" is required and must be text`)
  }
  return value.trim()
}

/** "2027-01-03 | Fixed the price." entries, checked and put in date order */
const parseUpdates = (value: Value | undefined, postDate: string): PostUpdate[] => {
  if (value === undefined) return []
  if (!Array.isArray(value)) {
    throw new Error('"updates" must be a list, like updates: ["2027-01-03 | What changed."]')
  }
  const notes = value.map((entry): PostUpdate => {
    const bar = entry.indexOf('|')
    const date = (bar === -1 ? '' : entry.slice(0, bar)).trim()
    const text = (bar === -1 ? '' : entry.slice(bar + 1)).trim()
    if (!isIsoDate(date) || text === '') {
      throw new Error(
        `each "updates" entry must look like "YYYY-MM-DD | What changed", got "${entry}"`
      )
    }
    if (date < postDate) throw new Error(`an "updates" date can't be earlier than "date": ${date}`)
    return { date, text }
  })
  // a stable sort keeps same-day notes in the order they were written
  return notes.sort((a, b) => a.date.localeCompare(b.date))
}

/** parse and validate a whole post file; `slug` comes from the file name */
export const parsePost = (raw: string, slug: string): { meta: PostMeta; body: string } => {
  if (!isValidSlug(slug)) {
    throw new Error(`"${slug}" isn't a valid file name: use lowercase letters, numbers and hyphens`)
  }
  const { data, body } = splitFrontmatter(raw)

  const unknown = Object.keys(data).filter((k) => !(KNOWN_KEYS as readonly string[]).includes(k))
  if (unknown.length > 0) {
    throw new Error(`unknown frontmatter key(s): ${unknown.join(', ')}`)
  }

  const title = requireString(data, 'title')
  const description = requireString(data, 'description')
  const date = requireString(data, 'date')
  if (!isIsoDate(date))
    throw new Error(`"date" must be a real date written YYYY-MM-DD, got "${date}"`)

  let updated: string | undefined
  if ('updated' in data) {
    updated = requireString(data, 'updated')
    if (!isIsoDate(updated))
      throw new Error(`"updated" must be written YYYY-MM-DD, got "${updated}"`)
    if (updated < date) throw new Error('"updated" can\'t be earlier than "date"')
  }

  const updates = parseUpdates(data.updates, date)
  // with no explicit "updated" date, the newest note says when the post last changed
  if (!updated && updates.length > 0) updated = updates[updates.length - 1].date

  const tags = data.tags ?? []
  if (!Array.isArray(tags)) throw new Error('"tags" must be a list, like tags: [mfa, passwords]')

  const draft = data.draft ?? false
  if (typeof draft !== 'boolean') throw new Error('"draft" must be true or false')

  if (body.trim() === '') throw new Error('the post has no content below the frontmatter')

  return {
    meta: {
      slug,
      title,
      description,
      date,
      ...(updated ? { updated } : {}),
      ...(updates.length > 0 ? { updates } : {}),
      tags,
      draft,
      readingMinutes: readingMinutes(body)
    },
    body
  }
}
