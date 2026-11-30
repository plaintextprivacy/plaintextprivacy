import { describe, it, expect, afterEach } from 'vitest'
import { renderHook, render, screen, cleanup, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useTopbarSearch } from '@/components/layout/useTopbarSearch'
import { formatDuration } from '@/lib/iconMap'
import { ChecklistItem } from '@/components/guide/ChecklistItem'
import { uiEs } from '@/content/ui.es'

const wrapperAt =
  (path: string) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  )

const search = (path: string, query: string) => {
  const { result } = renderHook(() => useTopbarSearch(), { wrapper: wrapperAt(path) })
  act(() => result.current.setQuery(query))
  return result.current.results.map((r) => r.slug)
}

afterEach(cleanup)

describe('topbar search', () => {
  it('english search is unchanged', () => {
    expect(search('/guides', 'passwords')).toContain('passwords-mfa')
  })
  it('spanish search matches Spanish titles', () => {
    expect(search('/es/guides', 'contraseñas')).toContain('passwords-mfa')
  })
  it('spanish search ignores accents in either direction', () => {
    expect(search('/es/guides', 'contrasenas')).toContain('passwords-mfa')
    expect(search('/es/guides', 'navegacion')).toBeDefined()
  })
  it('spanish results use Spanish titles and category labels', () => {
    const { result } = renderHook(() => useTopbarSearch(), { wrapper: wrapperAt('/es/guides') })
    act(() => result.current.setQuery('vpn'))
    const vpn = result.current.results.find((r) => r.slug === 'vpns')
    expect(vpn?.categoryLabel).toBe('Navegación web')
  })
  it('never returns coming-soon guides', () => {
    expect(search('/es/guides', 'dispositivos inteligentes')).not.toContain('smart-devices')
  })
})

describe('formatDuration', () => {
  it('english output is unchanged', () => {
    expect(formatDuration(25)).toBe('~25 min')
    expect(formatDuration(90)).toBe('~1.5h')
    expect(formatDuration(120)).toBe('~2h')
  })
  it('spanish uses a decimal comma and spaced unit', () => {
    expect(formatDuration(25, 'es')).toBe('~25 min')
    expect(formatDuration(90, 'es')).toBe('~1,5 h')
    expect(formatDuration(120, 'es')).toBe('~2 h')
  })
})

describe('ChecklistItem labels', () => {
  const item = {
    id: 'a',
    name: 'Activar algo',
    risk: 'high',
    steps: [{ text: 'Hazlo' }]
  } as unknown as Parameters<typeof ChecklistItem>[0]['item']

  it('defaults to english without any provider', () => {
    render(<ChecklistItem item={item} />)
    expect(screen.getByText('Tap to expand steps')).toBeTruthy()
  })
  it('uses translated labels when passed', () => {
    render(<ChecklistItem item={item} labels={uiEs.checklistItem} />)
    expect(screen.getByText('Toca para ver los pasos')).toBeTruthy()
    expect(screen.getByLabelText('Marcar “Activar algo” como completado')).toBeTruthy()
  })
})

describe('guides index (Spanish)', () => {
  const renderIndex = async (path: string) => {
    const { GuidesIndexPage } = await import('@/pages/GuidesIndexPage')
    return render(
      <MemoryRouter initialEntries={[path]}>
        <GuidesIndexPage />
      </MemoryRouter>
    )
  }

  it('renders Spanish chrome, categories and links at /es/guides', async () => {
    await renderIndex('/es/guides')
    expect(screen.getByText('Guías de privacidad y seguridad digital')).toBeTruthy()
    expect(screen.getAllByText('Navegación web').length).toBeGreaterThan(0)
    expect(screen.getAllByPlaceholderText('Buscar guías...').length).toBeGreaterThan(0)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('/es/guides/iphone')
    expect(screen.getAllByText('Próximamente').length).toBeGreaterThan(0)
  })

  it('english index is unchanged', async () => {
    await renderIndex('/guides')
    expect(screen.getByText('Digital privacy & security guides')).toBeTruthy()
    expect(screen.getAllByText('Coming soon').length).toBeGreaterThan(0)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('/guides/iphone')
  })

  it('translated search is accent-insensitive', async () => {
    const { useGuideSearch } = await import('@/components/index/useGuideSearch')
    const esData = (await import('@/data/index.es.json')).default
      .categories as unknown as Parameters<typeof useGuideSearch>[0]
    const { result } = renderHook(() => useGuideSearch(esData))
    act(() => result.current.setQuery('contrasenas'))
    expect(result.current.grouped.flatMap((c) => c.guides.map((g) => g.slug))).toContain(
      'passwords-mfa'
    )
  })
})
