import { describe, it, expect } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Spanish guide validation
 *
 * Translated guides live in src/data/guides-es/ with the same filename as the
 * English guide. Prose is free to differ, but anything the app reads
 * structurally (slugs, ids, risk levels, step counts, source urls, table
 * shape) must be identical, because progress tracking, scoring, filtering and
 * the guide sidebar all key off those values
 */

type Item = {
  id: string
  risk: string
  steps: Array<{ text: string }>
  sources?: Array<{ label: string; url: string }>
}
type Section = { id: string; risk: string; items: Item[] }
type Guide = {
  slug: string
  layout: string
  category: string
  meta: Record<string, unknown>
  context?: unknown
  warning?: unknown
  comparisonTable?: {
    columns: Array<{ id: string; url?: string; recommended?: boolean }>
    rows: Array<{ values: Record<string, string> }>
  }
  sections: Section[]
}

const dataDir = join(__dirname, '../../src/data')
const enDir = join(dataDir, 'guides')
const esDir = join(dataDir, 'guides-es')

const load = (dir: string): Array<{ file: string; slug: string; data: Guide }> =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => ({
          file: f,
          slug: f.replace('.json', ''),
          data: JSON.parse(readFileSync(join(dir, f), 'utf-8')) as Guide
        }))
    : []

const enGuides = new Map(load(enDir).map((g) => [g.slug, g.data]))
const esGuides = load(esDir)

// backtick-wrapped ui names stay in english in translated guides
const codeSpans = (text: string) => text.match(/`[^`]+`/g) ?? []
const items = (g: Guide) => g.sections.flatMap((s) => s.items)

// nothing to check until the first translation exists
describe.skipIf(esGuides.length === 0)('Spanish guides (guides-es)', () => {
  it('slug matches filename', () => {
    for (const { file, slug, data } of esGuides) {
      expect(data.slug, `${file}: slug mismatch`).toBe(slug)
    }
  })

  it('every Spanish guide has an English counterpart', () => {
    for (const { file, slug } of esGuides) {
      expect(enGuides.has(slug), `${file}: no matching guides/${slug}.json`).toBe(true)
    }
  })

  describe.each(esGuides)('$file', ({ file, slug, data }) => {
    const en = enGuides.get(slug)

    it.skipIf(!en)('matches the English guide structure', () => {
      const base = en as Guide

      expect(data.layout, `${file}: layout`).toBe(base.layout)
      expect(data.category, `${file}: category`).toBe(base.category)
      expect(!!data.context, `${file}: context presence`).toBe(!!base.context)
      expect(!!data.warning, `${file}: warning presence`).toBe(!!base.warning)

      // same sections, same order, same risk levels
      expect(
        data.sections.map((s) => [s.id, s.risk]),
        `${file}: sections differ from English`
      ).toEqual(base.sections.map((s) => [s.id, s.risk]))

      // same items, same order within each section
      data.sections.forEach((section, i) => {
        expect(
          section.items.map((it) => it.id),
          `${file}: items in section "${section.id}" differ from English`
        ).toEqual(base.sections[i].items.map((it) => it.id))
      })
    })

    it.skipIf(!en)('items keep risk, step count, and source urls', () => {
      const base = new Map(items(en as Guide).map((it) => [it.id, it]))

      for (const item of items(data)) {
        const src = base.get(item.id)
        if (!src) continue // reported by the structure test
        expect(item.risk, `${file}: ${item.id} risk`).toBe(src.risk)
        expect(item.steps.length, `${file}: ${item.id} step count`).toBe(src.steps.length)
        expect(
          (item.sources ?? []).map((s) => s.url),
          `${file}: ${item.id} source urls (add the same sources as English)`
        ).toEqual((src.sources ?? []).map((s) => s.url))
      }
    })

    it.skipIf(!en)('steps keep the same backtick ui names', () => {
      // a few steps use backticks for an example or a generic label
      const translatedSpans = new Set([
        'passwords-mfa.json:password-length',
        'passwords-mfa.json:setup-authenticator',
        'passwords-mfa.json:account-priority',
        'browsers.json:brave-settings'
      ])
      const base = new Map(items(en as Guide).map((it) => [it.id, it]))

      for (const item of items(data)) {
        const src = base.get(item.id)
        if (!src || translatedSpans.has(`${file}:${item.id}`)) continue
        item.steps.forEach((step, i) => {
          expect(
            codeSpans(step.text),
            `${file}: ${item.id}.steps[${i}] backtick names differ from English`
          ).toEqual(codeSpans(src.steps[i].text))
        })
      }
    })

    it.skipIf(!en)('meta has no fields the English guide lacks', () => {
      const extra = Object.keys(data.meta).filter((k) => !(k in (en as Guide).meta))
      expect(extra, `${file}: meta has stale/extra keys`).toEqual([])
    })

    it.skipIf(!en)('comparisonTable keeps the same columns and row shape', () => {
      const base = (en as Guide).comparisonTable
      expect(!!data.comparisonTable, `${file}: comparisonTable presence`).toBe(!!base)
      if (!base || !data.comparisonTable) return

      expect(data.comparisonTable.columns.map((c) => [c.id, c.url, !!c.recommended])).toEqual(
        base.columns.map((c) => [c.id, c.url, !!c.recommended])
      )
      expect(data.comparisonTable.rows.length, `${file}: row count`).toBe(base.rows.length)
      data.comparisonTable.rows.forEach((row, i) => {
        expect(Object.keys(row.values), `${file}: rows[${i}] value keys`).toEqual(
          Object.keys(base.rows[i].values)
        )
      })
    })
  })
})

// index.es.json must mirror index.json's structure
describe('index.es.json', () => {
  const esPath = join(dataDir, 'index.es.json')

  it.skipIf(!existsSync(esPath))('mirrors index.json slugs, risk, status, and order', () => {
    type IndexFile = {
      categories: Array<{
        id: string
        icon: string
        guides: Array<{ slug: string; risk: string; status: string; icon: string }>
      }>
    }
    const en = JSON.parse(readFileSync(join(dataDir, 'index.json'), 'utf-8')) as IndexFile
    const es = JSON.parse(readFileSync(esPath, 'utf-8')) as IndexFile

    const shape = (idx: IndexFile) =>
      idx.categories.map((c) => [
        c.id,
        c.icon,
        c.guides.map((g) => [g.slug, g.risk, g.status, g.icon])
      ])

    expect(shape(es)).toEqual(shape(en))
  })
})

// resources.es.json must mirror resources.json
// organizations and urls are not translated
describe('resources.es.json', () => {
  const esPath = join(dataDir, 'resources.es.json')

  it.skipIf(!existsSync(esPath))('mirrors resources.json ids, urls, colors, and tag counts', () => {
    type ResFile = {
      categories: Array<{
        id: string
        accentColor: string
        resources: Array<{ id: string; url: string; displayUrl: string; tags: string[] }>
      }>
    }
    const en = JSON.parse(readFileSync(join(dataDir, 'resources.json'), 'utf-8')) as ResFile
    const es = JSON.parse(readFileSync(esPath, 'utf-8')) as ResFile

    const shape = (f: ResFile) =>
      f.categories.map((c) => [
        c.id,
        c.accentColor,
        c.resources.map((r) => [r.id, r.url, r.displayUrl, r.tags.length])
      ])

    expect(shape(es)).toEqual(shape(en))
  })
})
