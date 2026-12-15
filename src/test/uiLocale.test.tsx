import { describe, it, expect } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Topbar } from '@/components/layout/Topbar'
import { Footer } from '@/components/layout/Footer'
import { PageLayout } from '@/components/layout/PageLayout'
import { hasSpanishRoute } from '@/lib/localeRoutes'
import { uiEn } from '@/content/ui'
import { uiEs } from '@/content/ui.es'

const at = (path: string, el: React.ReactElement) =>
    render(<MemoryRouter initialEntries={[path]}>{el}</MemoryRouter>)
const hrefs = () => screen.getAllByRole('link').map((a) => a.getAttribute('href'))

describe('staged routing', () => {
  it('hasSpanishRoute', () => {
    expect(hasSpanishRoute('/risk-profile')).toBe(true)
    expect(hasSpanishRoute('/es/risk-profile')).toBe(true)
    expect(hasSpanishRoute('/guides/iphone')).toBe(true)
    expect(hasSpanishRoute('/guides')).toBe(true)
    expect(hasSpanishRoute('/about')).toBe(true)
    expect(hasSpanishRoute('/help')).toBe(true)
    expect(hasSpanishRoute('/privacy')).toBe(true)
    expect(hasSpanishRoute('/es/privacy')).toBe(true)
    expect(hasSpanishRoute('/not-translated-yet')).toBe(false)
    expect(hasSpanishRoute('/blog')).toBe(false)
    expect(hasSpanishRoute('/blog/some-post')).toBe(false)
    expect(hasSpanishRoute('/')).toBe(true)
    expect(hasSpanishRoute('/es')).toBe(true)
  })
  it('ui string sets have identical keys', () => {
    // categoryNames is intentionally empty in English
    const keys = (o: object): string[] =>
        Object.entries(o).flatMap(([k, v]) =>
            k === 'categoryNames'
                ? []
                : typeof v === 'object' && v !== null
                    ? keys(v).map((s) => `${k}.${s}`)
                    : [k]
        )
    expect(keys(uiEs).sort()).toEqual(keys(uiEn).sort())
  })
})

describe('Topbar', () => {
  it('EN on a page with a Spanish twin offers Español, preserving path', () => {
    at('/risk-profile', <Topbar />)
    expect(screen.getAllByText('Español')[0].closest('a')?.getAttribute('href')).toBe(
        '/es/risk-profile'
    )
    cleanup()
  })
  it('EN on a page without a Spanish twin hides the toggle', () => {
    at('/not-translated-yet', <Topbar />)
    expect(screen.queryByText('Español')).toBeNull()
    cleanup()
  })
  it('ES shows English toggle back to the same page, Spanish nav, and localizes only ready links', () => {
    at('/es/guides/iphone', <Topbar />)
    expect(screen.getAllByText('English')[0].closest('a')?.getAttribute('href')).toBe(
        '/guides/iphone'
    )
    expect(screen.getAllByText('Guías').length).toBeGreaterThan(0)
    const h = hrefs()
    expect(h).toContain('/es/risk-profile') // ready
    expect(h).toContain('/es/guides') // ready -> localized
    expect(h).toContain('/es/about') // ready -> localized
    expect(h).toContain('/es/help') // ready -> localized
    expect(h).toContain('/es/resources') // ready -> localized
    cleanup()
  })
  it('marks the active nav link in Spanish', () => {
    at('/es/risk-profile', <Topbar />)
    const active = screen
        .getAllByRole('link')
        .filter((a) => a.getAttribute('aria-current') === 'page')
    expect(active.length).toBeGreaterThan(0)
    expect(active[0].textContent).toBe('Perfil de riesgo')
    cleanup()
  })
  it('toggle keeps query string and hash', () => {
    at('/risk-profile?x=1#top', <Topbar />)
    expect(screen.getAllByText('Español')[0].closest('a')?.getAttribute('href')).toBe(
        '/es/risk-profile?x=1#top'
    )
    cleanup()
  })
})

describe('Footer', () => {
  it('ES: translated copy, ready routes localized (privacy policy included)', () => {
    at('/es/risk-profile', <Footer />)
    expect(screen.getByText('Política de privacidad').closest('a')?.getAttribute('href')).toBe(
        '/es/privacy'
    )
    expect(screen.getByText('Evaluación de riesgo').closest('a')?.getAttribute('href')).toBe(
        '/es/risk-profile'
    )
    // the blog is English only
    expect(screen.getByText('Blog').closest('a')?.getAttribute('href')).toBe('/blog')
    cleanup()
  })
})

describe('PageLayout', () => {
  it('sets <html lang> and translates the skip link from the url', () => {
    at('/es/risk-profile', <PageLayout>content</PageLayout>)
    expect(document.documentElement.lang).toBe('es')
    expect(screen.getByText('Saltar al contenido principal')).toBeTruthy()
    cleanup()

    at('/risk-profile', <PageLayout>content</PageLayout>)
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByText('Skip to main content')).toBeTruthy()
    cleanup()
  })
})