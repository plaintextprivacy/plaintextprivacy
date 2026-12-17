import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { PostMeta } from '@/lib/frontmatter'

const post = (slug: string, date: string, extra: Partial<PostMeta> = {}): PostMeta => ({
  slug,
  title: `Title of ${slug}`,
  description: `About ${slug}`,
  date,
  tags: [],
  draft: false,
  readingMinutes: 3,
  ...extra
})

const state = vi.hoisted(() => ({
  posts: [] as PostMeta[],
  bodies: {} as Record<string, string | Error>
}))

vi.mock('@/lib/blog', async () => {
  const real = await vi.importActual<typeof import('@/lib/blog')>('@/lib/blog')
  return {
    ...real,
    get POSTS() {
      return state.posts
    },
    getPost: (slug: string) => state.posts.find((p) => p.slug === slug),
    loadPostBody: async (slug: string) => {
      const body = state.bodies[slug]
      if (body instanceof Error) throw body
      return body ?? null
    }
  }
})

// the guides' header and footer need data these tests don't care about
vi.mock('@/components/layout/PageLayout', () => ({
  PageLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>
}))

import { BlogIndexPage } from '@/pages/BlogIndexPage'
import { BlogPostPage } from '@/pages/BlogPostPage'

const Where = () => <p data-testid='where'>{useLocation().pathname}</p>

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path='/blog' element={<BlogIndexPage />} />
        <Route path='/blog/:slug' element={<BlogPostPage />} />
      </Routes>
      <Where />
    </MemoryRouter>
  )

afterEach(() => {
  cleanup()
  state.posts = []
  state.bodies = {}
})

describe('BlogIndexPage', () => {
  it('lists each post newest first with its date and reading time, and never shows tags', () => {
    state.posts = [
      post('newer', '2026-12-14', { tags: ['mfa', 'passwords'] }),
      post('older', '2026-01-02')
    ]
    at('/blog')

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: /Title of/ })
    expect(links.map((l) => l.textContent)).toEqual(['Title of newer', 'Title of older'])
    expect(links[0]).toHaveAttribute('href', '/blog/newer')
    expect(screen.getByText('December 14, 2026')).toBeInTheDocument()
    expect(screen.getAllByText('3 min read')).toHaveLength(2)
    expect(screen.queryByText(/mfa|passwords/)).toBeNull()
    expect(screen.getByText('About newer')).toBeInTheDocument()
  })

  describe('search', () => {
    const several = () => {
      state.posts = [
        post('sms', '2026-12-14', {
          title: 'Why text-message codes fail',
          description: 'SIM swapping explained',
          tags: ['mfa', 'sim-swapping']
        }),
        post('vpn', '2026-06-01', {
          title: 'Do you need a VPN?',
          description: 'What a VPN does and does not hide',
          tags: ['networking']
        }),
        post('keys', '2026-01-02', {
          title: 'Passkeys in practice',
          description: 'Going passwordless'
        })
      ]
    }

    it('is hidden until there are at least two posts', () => {
      state.posts = [post('only', '2026-01-01')]
      at('/blog')
      expect(screen.queryByRole('searchbox')).toBeNull()
    })

    it('does not draw a second rule between the search line and the first post', () => {
      several()
      at('/blog')
      expect(screen.getAllByRole('list')[0].className).not.toMatch(/border-t/)
    })

    it('filters by title, description and the hidden tags, without showing the tags', async () => {
      several()
      at('/blog')
      const box = screen.getByRole('searchbox', { name: 'Search posts' })
      const titles = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

      expect(titles()).toHaveLength(3)

      await userEvent.type(box, 'vpn')
      expect(titles()).toEqual(['Do you need a VPN?'])

      await userEvent.clear(box)
      await userEvent.type(box, 'sim-swapping') // a tag, not in any title or description
      expect(titles()).toEqual(['Why text-message codes fail'])
      expect(screen.queryByText(/sim-swapping/)).toBeNull()
    })

    it('says so when nothing matches, and clearing brings every post back', async () => {
      several()
      at('/blog')
      await userEvent.type(screen.getByRole('searchbox'), 'zzzzzz')
      expect(screen.getByText('No posts match “zzzzzz”.')).toBeInTheDocument()
      expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0)

      await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
      expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
    })

    it('keeps the query in the address, so a shared link or the back button restores it', () => {
      several()
      at('/blog?q=passkeys')
      expect(screen.getByRole('searchbox')).toHaveValue('passkeys')
      expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
        'Passkeys in practice'
      ])
    })
  })

  it('draws its own rule above a lone post, which has no search line to serve as one', () => {
    state.posts = [post('only', '2026-01-01')]
    at('/blog')
    expect(screen.getAllByRole('list')[0].className).toMatch(/border-t/)
  })

  it('links to the feed', () => {
    state.posts = [post('a', '2026-01-01')]
    at('/blog')
    expect(screen.getByRole('link', { name: /rss feed/i })).toHaveAttribute('href', '/rss.xml')
  })

  it('shows a friendly message and no list when nothing is published', () => {
    at('/blog')
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('flags drafts', () => {
    state.posts = [post('wip', '2026-01-01', { draft: true })]
    at('/blog')
    expect(screen.getByText('Draft')).toBeInTheDocument()
  })
})

describe('BlogPostPage', () => {
  it('shows the post: title, byline, rendered text', async () => {
    state.posts = [post('hello', '2026-12-14', { updated: '2027-01-03', tags: ['mfa'] })]
    state.bodies.hello = '## A section\n\nSome **bold** text.'
    at('/blog/hello')

    expect(screen.getByRole('heading', { level: 1, name: 'Title of hello' })).toBeInTheDocument()
    expect(screen.getByText('December 14, 2026')).toBeInTheDocument()
    expect(screen.getByText(/Updated January 3, 2027/)).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: /A section/ })).toBeInTheDocument()
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.queryByText('#mfa')).toBeNull()
    expect(screen.queryByText('mfa')).toBeNull()
    expect(screen.getByRole('link', { name: /back|all posts/i })).toHaveAttribute('href', '/blog')
  })

  it('lists dated updates and corrections under the post, with links', async () => {
    state.posts = [
      post('hello', '2026-12-14', {
        updated: '2027-01-03',
        updates: [
          { date: '2026-12-20', text: 'Fixed the **price**.' },
          { date: '2027-01-03', text: 'Added [the source](https://example.org/src).' }
        ]
      })
    ]
    state.bodies.hello = 'Body text.'
    at('/blog/hello')
    await screen.findByText('Body text.')

    const section = screen.getByRole('region', { name: /updates and corrections/i })
    const items = within(section).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('December 20, 2026')
    expect(within(items[0]).getByText('price').tagName).toBe('STRONG')
    const link = within(items[1]).getByRole('link', { name: 'the source' })
    expect(link).toHaveAttribute('href', 'https://example.org/src')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('has no updates section when a post has none', async () => {
    state.posts = [post('plain', '2026-12-14')]
    state.bodies.plain = 'Body text.'
    at('/blog/plain')
    await screen.findByText('Body text.')
    expect(screen.queryByText(/updates and corrections/i)).toBeNull()
  })

  it('links to the newer and older posts', async () => {
    state.posts = [post('c', '2026-03-01'), post('b', '2026-02-01'), post('a', '2026-01-01')]
    state.bodies.b = 'text'
    at('/blog/b')
    await screen.findByText('text')

    const nav = screen.getByRole('navigation', { name: /more posts/i })
    const links = Array.from(nav.querySelectorAll('a')).map((a) => a.getAttribute('href'))
    expect(links).toEqual(['/blog/a', '/blog/c'])
  })

  it('has no navigation when it is the only post', async () => {
    state.posts = [post('only', '2026-01-01')]
    state.bodies.only = 'text'
    at('/blog/only')
    await screen.findByText('text')
    expect(screen.queryByRole('navigation', { name: /more posts/i })).toBeNull()
  })

  it('sends an unknown post back to the index', async () => {
    state.posts = [post('a', '2026-01-01')]
    at('/blog/not-a-post')
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/blog'))
    expect(screen.getByTestId('where').textContent).toBe('/blog')
  })

  it('offers a retry when the text fails to load', async () => {
    state.posts = [post('a', '2026-01-01')]
    state.bodies.a = new Error('offline')
    at('/blog/a')
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t be loaded/i)

    state.bodies.a = 'it worked'
    screen.getByRole('button', { name: /try again/i }).click()
    expect(await screen.findByText('it worked')).toBeInTheDocument()
  })
})
