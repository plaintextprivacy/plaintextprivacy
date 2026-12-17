import { describe, it, expect, afterEach } from 'vitest'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { blogSitemapPaths, readPosts, renderRss, transformPost } from '../../vite/markdownPosts'
import type { LoadedPost } from '../../vite/markdownPosts'
import { parsePost } from '@/lib/frontmatter'

const file = (front: string, body = 'Body text here.') => `---\n${front}\n---\n\n${body}\n`
const front = (extra = '') =>
  `title: "Title: with <brackets> & more"\ndescription: A description\ndate: 2026-12-14${extra}`

const load = (raw: string, slug: string): LoadedPost => parsePost(raw, slug)

describe('transformPost', () => {
  const raw = file(front('\ntags: [a]'))

  it('exports the frontmatter for ?meta and the text otherwise', () => {
    const meta = transformPost(raw, 'my-post', true, { production: false })
    expect(meta).toMatch(/^export default \{/)
    expect(meta).toContain('"slug":"my-post"')
    expect(meta).not.toContain('Body text here')

    const body = transformPost(raw, 'my-post', false, { production: false })
    expect(body).toBe('export default "Body text here.\\n"\n')
  })

  it('keeps drafts while developing', () => {
    const draft = file(front('\ndraft: true'))
    expect(transformPost(draft, 'd', true, { production: false })).toContain('"draft":true')
    expect(transformPost(draft, 'd', false, { production: false })).toContain('Body text here')
  })

  it('strips a draft completely from a production build', () => {
    const draft = file(front('\ndraft: true'))
    const meta = transformPost(draft, 'd', true, { production: true })
    const body = transformPost(draft, 'd', false, { production: true })
    expect(meta).toBe('export default null\n')
    expect(body).toBe("export default ''\n")
    // neither module contains the title or the text
    expect(meta + body).not.toContain('Title')
    expect(meta + body).not.toContain('Body text')
  })

  it('still ships a published post in production', () => {
    expect(transformPost(raw, 'p', true, { production: true })).toContain('"slug":"p"')
  })
})

describe('folder helpers', () => {
  let dir = ''
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }))

  const setup = (files: Record<string, string>) => {
    dir = mkdtempSync(join(tmpdir(), 'blog-'))
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text)
    return dir
  }

  it('lists published posts newest first and skips drafts and non-post files', () => {
    const d = setup({
      'old.md': file('title: Old\ndescription: d\ndate: 2026-01-01'),
      'new.md': file('title: New\ndescription: d\ndate: 2026-06-01'),
      'wip.md': file('title: Wip\ndescription: d\ndate: 2026-07-01\ndraft: true'),
      'README.md': '# not a post',
      'notes.txt': 'ignored'
    })
    expect(readPosts(d).map((p) => p.meta.slug)).toEqual(['new', 'old'])
    expect(readPosts(d, true).map((p) => p.meta.slug)).toEqual(['wip', 'new', 'old'])
  })

  it('treats a missing posts folder as a blog with no posts', () => {
    const root = mkdtempSync(join(tmpdir(), 'root-'))
    dir = root
    expect(readPosts(join(root, 'src/content/blog'))).toEqual([])
    expect(blogSitemapPaths(root)).toEqual(['/blog'])
  })

  it('names the file when a post is broken', () => {
    const d = setup({
      'bad.md': file('title: No description\ndate: 2026-01-01')
    })
    expect(() => readPosts(d)).toThrow(/^bad\.md: .*"description" is required/)
  })

  it('lists the sitemap paths for the index and each published post', () => {
    const root = mkdtempSync(join(tmpdir(), 'root-'))
    dir = root
    const posts = join(root, 'src/content/blog')
    mkdirSync(posts, { recursive: true })
    writeFileSync(join(posts, 'a.md'), file('title: A\ndescription: d\ndate: 2026-01-01'))
    writeFileSync(
      join(posts, 'b.md'),
      file('title: B\ndescription: d\ndate: 2026-02-01\ndraft: true')
    )
    expect(blogSitemapPaths(root)).toEqual(['/blog', '/blog/a'])
  })
})

describe('renderRss', () => {
  const posts = [
    load(
      file(
        front('\ntags: [mfa, "two words"]'),
        'See [the guide](/guides/passwords-mfa) and ![pic](/blog/a.png).\n\n<script>alert(1)</script>\n\nEnd ]]> marker.'
      ),
      'first-post'
    ),
    load(file('title: Second\ndescription: d\ndate: 2026-01-02'), 'second-post')
  ]
  const xml = renderRss(posts, 'https://example.org')

  it('is a feed with a channel, a self link and one item per post', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('<rss version="2.0"')
    expect(xml).toContain('<atom:link href="https://example.org/rss.xml" rel="self"')
    expect(xml.match(/<item>/g)).toHaveLength(2)
    expect(xml).toContain('<guid isPermaLink="true">https://example.org/blog/first-post</guid>')
  })

  it('escapes text in titles and uses real dates', () => {
    expect(xml).toContain('<title>Title: with &lt;brackets&gt; &amp; more</title>')
    expect(xml).toContain('<pubDate>Mon, 14 Dec 2026 12:00:00 GMT</pubDate>')
    expect(xml).toContain('<category>two words</category>')
  })

  it('turns site links into absolute ones in the full text', () => {
    expect(xml).toContain('href="https://example.org/guides/passwords-mfa"')
    expect(xml).toContain('src="https://example.org/blog/a.png"')
  })

  it('shows raw HTML as text and survives "]]>" in the body', () => {
    expect(xml).not.toContain('<script>alert(1)</script>')
    expect(xml).toContain('&lt;script&gt;')
    // the only "]]>" in the feed are the ones that close each item's CDATA section
    expect(xml.match(/]]>/g)).toHaveLength(2)
  })

  it('has an empty channel when there are no posts', () => {
    const empty = renderRss([], 'https://example.org')
    expect(empty).not.toContain('<item>')
    expect(empty).not.toContain('lastBuildDate')
  })
})
