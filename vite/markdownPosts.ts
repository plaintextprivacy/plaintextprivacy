import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Marked } from 'marked'
import type { Plugin } from 'vite'
import { BLOG_INFO } from '../src/content/blogInfo'
import { isValidSlug, parsePost } from '../src/lib/frontmatter'
import type { PostMeta } from '../src/lib/frontmatter'

/**
 * Turns the Markdown files in src/content/blog into modules, and builds the RSS feed
 *
 * Every post is served as two modules so the post text never lands in the main bundle:
 *   import meta from './post.md?meta'   the frontmatter only (small: the index and the SEO tags use this)
 *   import body from './post.md'        the Markdown text (loaded on demand, one chunk per post)
 *
 * A post marked `draft: true` is a normal post while you run `npm run dev`, but in a production
 * build its meta becomes null and its body empty, so an unpublished title or draft text
 * can never end up in the JavaScript the site serves
 *
 * A mistake in a post's frontmatter fails the build with the file's name in the message
 */

export const SITE_ORIGIN = 'https://plaintextprivacy.org'

const POST_FILE = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/

export interface LoadedPost {
  meta: PostMeta
  body: string
}

export interface TransformOptions {
  /** true for `vite build`: drafts are stripped */
  production: boolean
}

/** the JavaScript for one .md import: `?meta` gives the frontmatter, no query gives the text */
export const transformPost = (
  raw: string,
  slug: string,
  wantsMeta: boolean,
  { production }: TransformOptions
): string => {
  const { meta, body } = parsePost(raw, slug)
  const stripped = production && meta.draft
  if (wantsMeta) return `export default ${stripped ? 'null' : JSON.stringify(meta)}\n`
  return `export default ${stripped ? "''" : JSON.stringify(body)}\n`
}

/**
 * every post in a folder, newest first. Drafts are left out unless includeDrafts is set
 * A folder that doesn't exist is a blog with no posts: git doesn't keep empty folders, so a fresh
 * checkout (CI, a deploy) has none until the first post is committed
 */
export const readPosts = (dir: string, includeDrafts = false): LoadedPost[] => {
  const posts: LoadedPost[] = []
  if (!existsSync(dir)) return posts
  for (const file of readdirSync(dir)) {
    const match = POST_FILE.exec(file)
    if (!match) continue
    try {
      const post = parsePost(readFileSync(join(dir, file), 'utf8'), match[1])
      if (includeDrafts || !post.meta.draft) posts.push(post)
    } catch (err) {
      throw new Error(`${file}: ${(err as Error).message}`)
    }
  }
  return posts.sort(
    (a, b) => b.meta.date.localeCompare(a.meta.date) || a.meta.title.localeCompare(b.meta.title)
  )
}

/** the site paths of the blog index and every published post, for the sitemap */
export const blogSitemapPaths = (root: string = process.cwd()): string[] => [
  '/blog',
  ...readPosts(resolve(root, BLOG_INFO.postsDir)).map((p) => `/blog/${p.meta.slug}`)
]

// RSS

const xmlEscape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** a CDATA section can't contain "]]>", so split it across two sections */
const cdata = (s: string): string => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`

const htmlEscape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Markdown to HTML for feed readers: site-relative links become absolute, raw HTML is shown as text (same as on the site) */
const renderHtml = (markdown: string, origin: string): string => {
  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      html: ({ text }) => htmlEscape(text)
    },
    walkTokens(token) {
      if ((token.type === 'link' || token.type === 'image') && token.href.startsWith('/')) {
        token.href = `${origin}${token.href}`
      }
    }
  })
  return marked.parse(markdown, { async: false })
}

// noon UTC keeps the day the same in every time zone
const rfc822 = (isoDate: string): string => new Date(`${isoDate}T12:00:00Z`).toUTCString()

export const renderRss = (posts: LoadedPost[], origin: string = SITE_ORIGIN): string => {
  const feedUrl = `${origin}${BLOG_INFO.feedPath}`
  const latest = posts[0]?.meta
  const items = posts.map(({ meta, body }) => {
    const link = `${origin}/blog/${meta.slug}`
    return [
      '    <item>',
      `      <title>${xmlEscape(meta.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${rfc822(meta.date)}</pubDate>`,
      `      <description>${xmlEscape(meta.description)}</description>`,
      ...meta.tags.map((t) => `      <category>${xmlEscape(t)}</category>`),
      `      <content:encoded>${cdata(renderHtml(body, origin))}</content:encoded>`,
      '    </item>'
    ].join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    '  <channel>',
    `    <title>${xmlEscape(BLOG_INFO.feedTitle)}</title>`,
    `    <link>${origin}/blog</link>`,
    `    <description>${xmlEscape(BLOG_INFO.tagline)}</description>`,
    '    <language>en-us</language>',
    ...(latest
      ? [`    <lastBuildDate>${rfc822(latest.updated ?? latest.date)}</lastBuildDate>`]
      : []),
    `    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n')
}

// the plugin

const slugOf = (file: string): string => {
  const name = file.slice(file.lastIndexOf('/') + 1).replace(/\.md$/, '')
  if (!isValidSlug(name)) {
    throw new Error(
      `${name}.md: file names are lowercase letters, numbers and hyphens (my-post.md)`
    )
  }
  return name
}

export interface MarkdownPostsOptions {
  /** the site's public address, for absolute links in the feed */
  origin?: string
}

export const markdownPosts = ({ origin = SITE_ORIGIN }: MarkdownPostsOptions = {}): Plugin => {
  let root = process.cwd()
  let production = false

  return {
    name: 'markdown-posts',
    enforce: 'pre',

    configResolved(config) {
      root = config.root
      production = config.command === 'build'
    },

    load(id) {
      const [file, query = ''] = id.split('?')
      if (!file.endsWith('.md')) return null
      let code: string
      try {
        code = transformPost(
          readFileSync(file, 'utf8'),
          slugOf(file),
          /(^|&)meta($|&)/.test(query),
          {
            production
          }
        )
      } catch (err) {
        this.error(`${file}: ${(err as Error).message}`)
      }
      return { code, map: null }
    },

    configureServer(server) {
      // `npm run dev` has no build step, so serve the feed from the source files
      server.middlewares.use(BLOG_INFO.feedPath, (_req, res) => {
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
        res.end(renderRss(readPosts(resolve(root, BLOG_INFO.postsDir)), origin))
      })
    },

    generateBundle() {
      // the Worker build runs this hook too; only the website's output gets the feed
      const environment = (this as { environment?: { name: string } }).environment
      if (environment && environment.name !== 'client') return

      this.emitFile({
        type: 'asset',
        fileName: BLOG_INFO.feedPath.slice(1),
        source: renderRss(readPosts(resolve(root, BLOG_INFO.postsDir)), origin)
      })
    }
  }
}
