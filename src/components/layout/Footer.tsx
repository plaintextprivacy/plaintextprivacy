import { Link } from 'react-router-dom'
import { APPS_URL } from '@/lib/apps'
import { FEATURED_SLUGS } from '@/lib/featuredSlugs.tsx'
import type { GuidesIndex } from '@/types/guide.ts'
import indexDataEn from '@/data/index.json'
import indexDataEs from '@/data/index.es.json'
import { useUi } from '@/lib/useUi'

const GUIDES_BY_LOCALE = {
  en: (indexDataEn as GuidesIndex).categories.flatMap(({ guides }) => guides),
  es: (indexDataEs as GuidesIndex).categories.flatMap(({ guides }) => guides)
}

const externalLinks = [
  { label: 'Electronic Frontier Foundation', href: 'https://eff.org' },
  { label: 'Privacy Guides', href: 'https://privacyguides.org' },
  { label: 'EFF Security Starter Pack', href: 'https://ssd.eff.org' },
  { label: 'Have I Been Pwned', href: 'https://haveibeenpwned.com' },
  { label: 'IntelTechniques', href: 'https://inteltechniques.com' },
  { label: "Hitchhiker's Guide to Anonymity", href: 'https://anonymousplanet.net' }
]

export const Footer = () => {
  const { t, lp, locale } = useUi()

  const topGuideLinks = FEATURED_SLUGS.map((slug) =>
    GUIDES_BY_LOCALE[locale].find((g) => g.slug === slug)
  )
    .filter((g) => g !== undefined)
    .map((g) => ({ label: g!.title, href: lp(`/guides/${g!.slug}`) }))

  const navColumns = [
    {
      label: t.footer.navigation,
      links: [
        { label: t.footer.home, href: lp('/') },
        { label: t.footer.allGuides, href: lp('/guides') },
        { label: t.footer.riskAssessment, href: lp('/risk-profile') },
        { label: t.nav.blog, href: lp('/blog') },
        { label: t.footer.about, href: lp('/about') },
        { label: t.footer.tools, href: APPS_URL },
        { label: 'Github', href: 'https://github.com/plaintextprivacy/plaintextprivacy' }
      ]
    },
    { label: t.footer.topGuides, links: topGuideLinks },
    { label: t.footer.externalResources, links: externalLinks }
  ]

  return (
    <footer className='border-t border-default px-6 py-12'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-8 flex items-center gap-2'>
          <span className='text-body-lg font-medium text-text-primary'>Plaintext</span>
          <span className='text-body-lg font-medium text-text-accent'>Privacy</span>
          <span className='ml-1 text-body-md text-text-tertiary'>{t.footer.tagline}</span>
        </div>

        <div className='mb-8 grid grid-cols-2 gap-8 sm:grid-cols-3'>
          {navColumns.map(({ label, links }) => (
            <div key={label}>
              <p className='mb-3 text-caption font-medium uppercase tracking-widest text-text-elevated'>
                {label}
              </p>
              <ul className='flex flex-col gap-2'>
                {links.map(({ label: linkLabel, href }) => {
                  const isExternal = href.startsWith('http')
                  return (
                    <li key={href}>
                      {isExternal ? (
                        <a
                          href={href}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='text-body text-text-secondary transition-colors hover:text-text-primary'
                        >
                          {linkLabel}
                        </a>
                      ) : (
                        <Link
                          to={href}
                          className='text-body text-text-secondary transition-colors hover:text-text-primary'
                        >
                          {linkLabel}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className='border-t border-default pt-6 flex flex-wrap items-start justify-between gap-4'>
          <p className='text-label leading-relaxed text-text-tertiary'>{t.footer.disclaimer}</p>
          {/* TODO lp() keeps this on the English policy until '/privacy' is added to SPANISH_ROUTES */}
          <Link
            to={lp('/privacy')}
            className='shrink-0 text-label text-text-tertiary transition-colors hover:text-accent'
          >
            {t.footer.privacyPolicy}
          </Link>
        </div>
      </div>
    </footer>
  )
}
