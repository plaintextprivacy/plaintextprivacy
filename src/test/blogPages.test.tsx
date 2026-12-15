import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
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
  it('lists each post newest first with its date, reading time and tags', () => {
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
    expect(screen.getByText('#mfa')).toBeInTheDocument()
    expect(screen.getByText('About newer')).toBeInTheDocument()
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
    expect(screen.getByRole('link', { name: /back|all posts/i })).toHaveAttribute('href', '/blog')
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
