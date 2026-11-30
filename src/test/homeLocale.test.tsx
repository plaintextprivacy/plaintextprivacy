import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HomePage } from '@/pages/HomePage'
import { homeContentEn } from '@/content/homeContent'
import { homeContentEs } from '@/content/homeContent.es'
import { useLocale } from '@/lib/useLocale'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'

afterEach(cleanup)

const renderAt = (path: string) =>
    render(
        <MemoryRouter initialEntries={[path]}>
          <HomePage />
        </MemoryRouter>
    )
const hrefs = () => screen.getAllByRole('link').map((a) => a.getAttribute('href'))

describe('home content', () => {
  it('spanish mirrors the english structure (links, counts)', () => {
    expect(homeContentEs.tldr.actions.map((a) => a.href)).toEqual(
        homeContentEn.tldr.actions.map((a) => a.href)
    )
    expect(homeContentEs.whoFor.profiles).toHaveLength(homeContentEn.whoFor.profiles.length)
  })
})

describe('HomePage', () => {
  it('english home is unchanged', () => {
    renderAt('/')
    expect(screen.getByText('digital privacy')).toBeTruthy()
    expect(screen.getByText('TL;DR')).toBeTruthy()
    expect(screen.getByText('Who this is for')).toBeTruthy()
    expect(hrefs()).toContain('/guides/passwords-mfa')
    expect(hrefs()).toContain('/risk-profile')
  })

  it('spanish home renders Spanish copy and links', () => {
    renderAt('/es')
    expect(screen.getByText('privacidad digital')).toBeTruthy()
    expect(screen.getByText('En resumen')).toBeTruthy()
    expect(screen.getByText('Para quién es esto')).toBeTruthy()
    expect(screen.getAllByText('Guías destacadas').length).toBeGreaterThan(0)
    const h = hrefs()
    expect(h).toContain('/es/guides/passwords-mfa')
    expect(h).toContain('/es/guides')
    expect(h).toContain('/es/risk-profile')
    // nothing on the Spanish home should send people to the English pages
    expect(h.filter((x) => x === '/guides' || x === '/risk-profile')).toEqual([])
  })

  it('spanish home shows the Spanish toggle back to English at /', () => {
    renderAt('/es')
    expect(screen.getAllByText('English')[0].closest('a')?.getAttribute('href')).toBe('/')
  })
})

describe('useLocale', () => {
  const at = (path: string) =>
      renderHook(() => useLocale(), {
        wrapper: ({ children }: { children: ReactNode }) => (
            <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
        )
      }).result.current

  it('only treats /es and /es/... as Spanish', () => {
    expect(at('/es')).toBe('es')
    expect(at('/es/guides')).toBe('es')
    expect(at('/essentials')).toBe('en')
    expect(at('/')).toBe('en')
  })
})

describe('one-on-one sessions language note', () => {
  it('Spanish Get Help says sessions are English only; English page has no note', async () => {
    const { GetHelpPage } = await import('@/pages/GetHelpPage')
    render(
        <MemoryRouter initialEntries={['/es/help']}>
          <GetHelpPage />
        </MemoryRouter>
    )
    expect(screen.getByRole('note').textContent).toContain('solo en inglés')
    cleanup()
    render(
        <MemoryRouter initialEntries={['/help']}>
          <GetHelpPage />
        </MemoryRouter>
    )
    expect(screen.queryByRole('note')).toBeNull()
  })

  it('Spanish home survivors profile carries the same note', () => {
    const survivors = homeContentEs.whoFor.profiles[1]
    expect(survivors.detail).toContain('solo en inglés')
  })
})