import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { GuidesIndexPage } from '@/pages/GuidesIndexPage'
import { GuidePage } from '@/pages/GuidePage'
import { RiskProfilePage } from '@/pages/RiskProfilePage'
import { HomePage } from '@/pages/HomePage'
import { AboutPage } from '@/pages/AboutPage'
import { StatsStrip } from '@/components/index/StatsStrip'
import { ContextBox } from '@/components/guide/ContextBox'
import { riskProfilePageContentEn } from '@/content/riskProfilePageUI'
import indexData from '@/data/index.json'
import type { GuidesIndex } from '@/types/guide'

afterEach(cleanup)

const renderAt = (path: string, page: React.ReactElement) =>
  render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>)

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.(tsx?|css)$/.test(name) ? [full] : []
  })

// read the config as text: importing it would pull in the tailwind plugins
const fontSizes = (): Record<string, number> => {
  const block = readFileSync('tailwind.config.ts', 'utf8').match(
    /fontSize: \{([\s\S]*?)\n    \},/
  )![1]
  return Object.fromEntries(
    [...block.matchAll(/'?([\w-]+)'?:\s*\['([\d.]+)rem'/g)].map(([, name, rem]) => [name, +rem])
  )
}

describe('font sizes', () => {
  it('has no tiny size, and nothing in src uses it', () => {
    expect(fontSizes()).not.toHaveProperty('tiny')
    const users = sourceFiles('src').filter(
      (file) => !file.includes('/test/') && /\btext-tiny\b/.test(readFileSync(file, 'utf8'))
    )
    expect(users).toEqual([])
  })

  it('keeps the scale in ascending order', () => {
    const sizes = fontSizes()
    const order = ['micro', 'caption', 'label', 'body', 'body-md', 'body-lg', 'ui']
    const rem = order.map((name) => sizes[name])
    expect(rem.every((n) => typeof n === 'number')).toBe(true)
    expect([...rem].sort((a, b) => a - b)).toEqual(rem)
  })
})

describe('guides index', () => {
  it('shows only the critical count and the time to complete', () => {
    renderAt('/guides', <GuidesIndexPage />)
    expect(screen.getByText('Critical priority guides')).toBeInTheDocument()
    expect(screen.getByText('To complete all published')).toBeInTheDocument()
    expect(screen.queryByText('Guides published')).toBeNull()
    expect(screen.queryByText('In progress')).toBeNull()
  })

  it('has no outlined boxes around the stats', () => {
    const { container } = render(<StatsStrip totalMinutes={90} criticalCount={4} />)
    expect(container.querySelector('[class*="border"]')).toBeNull()
    expect(container.querySelector('[class*="bg-bg-"]')).toBeNull()
    expect(container).toHaveTextContent('4')
    expect(container).toHaveTextContent('~1h 30m')
  })

  it('draws category icons without a filled tile', () => {
    renderAt('/guides', <GuidesIndexPage />)
    const heading = screen.getAllByRole('heading', { level: 2 })[0]
    const icon = heading.previousElementSibling as HTMLElement
    expect(icon.querySelector('svg')).not.toBeNull()
    expect(icon.className).not.toMatch(/bg-|rounded/)
  })
})

describe('guide page', () => {
  const slug = (indexData as GuidesIndex).categories
    .flatMap((c) => c.guides)
    .find((g) => g.status === 'published')!.slug

  const renderGuide = () =>
    renderAt(
      `/guides/${slug}`,
      <Routes>
        <Route path='/guides/:slug' element={<GuidePage />} />
      </Routes>
    )

  it('has no category pill above the title', () => {
    renderGuide()
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.previousElementSibling).toBeNull()
  })

  it('has no rule beside section labels', () => {
    const { container } = renderGuide()
    const sections = container.querySelectorAll('section[id^="section-"]')
    expect(sections.length).toBeGreaterThan(0)
    sections.forEach((section) => expect(section.querySelector('.h-px')).toBeNull())
  })

  it('context and warning boxes have no colored left bar', () => {
    for (const variant of ['info', 'warning'] as const) {
      const { container } = render(<ContextBox title='t' body='b' variant={variant} />)
      expect(container.firstElementChild!.className).not.toMatch(/border-l/)
      cleanup()
    }
  })
})

describe('risk profile intro', () => {
  const t = riskProfilePageContentEn.threatModelingBlurb

  it('shows the threat modeling text without a dropdown', () => {
    renderAt('/risk-profile', <RiskProfilePage />)
    expect(screen.getByRole('heading', { name: t.title })).toBeInTheDocument()
    expect(screen.getByText(t.fourQuestionsIntro)).toBeInTheDocument()
    t.questions.forEach(({ q }) => expect(screen.getByText(q)).toBeInTheDocument())
    expect(screen.queryByRole('button', { name: new RegExp(t.title) })).toBeNull()
  })
})

describe('second round of simplification', () => {
  it('home: no rule beside the tl;dr heading, and no badge above the hero title', () => {
    const { container } = renderAt('/', <HomePage />)
    const tldr = container.querySelector('section h2')!
    expect(tldr.parentElement!.querySelector('.h-px')).toBeNull()
    expect(screen.queryByText('Your guide to digital privacy')).toBeNull()
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.previousElementSibling).toBeNull()
    expect(title.className).toMatch(/text-display-lg/)
  })

  it('risk profile: the four questions are a numbered list', () => {
    renderAt('/risk-profile', <RiskProfilePage />)
    const t = riskProfilePageContentEn.threatModelingBlurb
    const list = screen.getByText(t.questions[0].q).closest('ol')!
    expect(list).not.toBeNull()
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(t.questions.length)
    items.forEach((item, i) => expect(item).toHaveTextContent(t.questions[i].q))
  })

  it('about: no rules beside section headings, icon sits beside the card text', () => {
    const { container } = renderAt('/about', <AboutPage />)
    expect(container.querySelector('.h-px')).toBeNull()
    const card = screen
      .getByRole('heading', { name: 'Audience-focused' })
      .closest('div[class*="flex"]')!
    expect(card.firstElementChild!.querySelector('svg')).not.toBeNull()
    expect(card.className).not.toMatch(/border|bg-/)
  })

  it('guides index: published cards have no "Published" tag, only their risk badge', () => {
    renderAt('/guides', <GuidesIndexPage />)
    expect(screen.queryByText('Published')).toBeNull()
    expect(screen.getAllByText('Critical').length).toBeGreaterThan(0)
  })

  it('guides index: no published counts, and "coming soon" gets its own yellow', () => {
    const { container } = renderAt('/guides', <GuidesIndexPage />)
    expect(container).not.toHaveTextContent(/\d+ of \d+ published/)
    const soon = screen.getAllByText('Coming soon')
    expect(soon.length).toBeGreaterThan(0)
    soon.forEach((badge) => {
      expect(badge.className).toMatch(/text-pending/)
      // the badge must not sit inside a dimmed element
      expect(badge.closest('[class*="opacity-"]')).toBeNull()
    })
  })
})
