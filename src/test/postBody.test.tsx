import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PostBody, headingSlug } from '@/components/blog/PostBody'

afterEach(cleanup)

const show = (markdown: string) =>
  render(
    <MemoryRouter>
      <PostBody markdown={markdown} />
    </MemoryRouter>
  )

describe('headingSlug', () => {
  it('lowercases, drops punctuation and accents, and joins words with hyphens', () => {
    expect(headingSlug('Why SMS codes fail')).toBe('why-sms-codes-fail')
    expect(headingSlug('¿Qué es un passkey?')).toBe('que-es-un-passkey')
    expect(headingSlug("What's in a name?")).toBe('whats-in-a-name')
    expect(headingSlug('???')).toBe('section')
  })
})

describe('PostBody', () => {
  it('gives headings anchors, shifts a # heading to a section, and numbers repeats', () => {
    const { container } = show('# One\n\n## Two\n\n### Two\n\n## Two\n')
    const ids = Array.from(container.querySelectorAll('h2, h3')).map((h) => h.id)
    expect(ids).toEqual(['one', 'two', 'two-1', 'two-2'])
    expect(container.querySelector('h1')).toBeNull()
    expect(screen.getAllByRole('link', { name: /link to this section/i })[0]).toHaveAttribute(
      'href',
      '#one'
    )
  })

  it('opens outside links safely and keeps site links inside the app', () => {
    show('[out](https://example.org) and [in](/guides/passwords-mfa) and [mail](mailto:a@b.co)')
    expect(screen.getByRole('link', { name: 'out' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: 'out' })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'in' })).not.toHaveAttribute('target')
    expect(screen.getByRole('link', { name: 'mail' })).not.toHaveAttribute('target')
    expect(screen.getByRole('link', { name: 'in' })).toHaveAttribute(
      'href',
      '/guides/passwords-mfa'
    )
    expect(screen.getByRole('link', { name: 'in' })).not.toHaveAttribute('rel')
    expect(screen.getByRole('link', { name: 'mail' })).toHaveAttribute('href', 'mailto:a@b.co')
  })

  it('shows raw HTML as plain text instead of running it', () => {
    const { container } = show(
      'Hi\n\n<script>window.hacked = 1</script>\n\n<img src=x onerror=alert(1)>'
    )
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('<script>')
  })

  it('drops javascript: links', () => {
    show('[click](javascript:alert(1))')
    const link = screen.queryByRole('link', { name: 'click' })
    expect(link?.getAttribute('href') ?? '').not.toMatch(/javascript:/i)
  })

  it('puts a lone image in a figure with its title as the caption, not inside a paragraph', () => {
    const { container } = show('![Alt text](/blog/pic.png "Figure 1")')
    const img = screen.getByRole('img', { name: 'Alt text' })
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img.closest('figure')).not.toBeNull()
    expect(img.closest('p')).toBeNull()
    expect(screen.getByText('Figure 1').tagName).toBe('FIGCAPTION')
    expect(container.querySelector('p')).toBeNull()
  })

  it('keeps an image that sits inside a sentence inline', () => {
    show('Look at ![icon](/blog/i.png) here')
    expect(screen.getByRole('img', { name: 'icon' })).toBeInTheDocument()
  })

  it('renders tables inside a scrollable wrapper', () => {
    const { container } = show('| A | B |\n| - | - |\n| 1 | 2 |')
    expect(screen.getByRole('columnheader', { name: 'A' })).toBeInTheDocument()
    expect(container.querySelector('table')?.parentElement?.className).toMatch(/overflow-x-auto/)
  })

  it('renders lists, quotes and code blocks', () => {
    const { container } = show('- a\n- b\n\n1. x\n\n> quoted\n\n```sh\nls -la\n```\n')
    expect(container.querySelectorAll('ul li')).toHaveLength(2)
    expect(container.querySelectorAll('ol li')).toHaveLength(1)
    expect(container.querySelector('blockquote')).toHaveTextContent('quoted')
    expect(container.querySelector('pre code')).toHaveTextContent('ls -la')
  })

  it('draws a section break for ---', () => {
    const { container } = show('one\n\n---\n\ntwo')
    expect(container.querySelector('hr')?.className).toContain('blog-rule')
  })

  it('gives the same ids when it renders twice', () => {
    const { container, rerender } = show('## Same\n\n## Same')
    const before = Array.from(container.querySelectorAll('h2')).map((h) => h.id)
    rerender(
      <MemoryRouter>
        <PostBody markdown={'## Same\n\n## Same'} />
      </MemoryRouter>
    )
    expect(Array.from(container.querySelectorAll('h2')).map((h) => h.id)).toEqual(before)
    expect(before).toEqual(['same', 'same-1'])
  })

  it('uses a hollow bullet for a nested list, and a square one a level below that', () => {
    const { container } = show('- a\n  - b\n    - c\n')
    const top = container.querySelector('ul')!
    expect(top.className).toContain('list-disc')
    expect(top.className).toContain('[&_ul]:list-[circle]')
    expect(top.className).toContain('[&_ul_ul]:list-[square]')
    expect(container.querySelectorAll('ul ul ul')).toHaveLength(1)
  })
})
