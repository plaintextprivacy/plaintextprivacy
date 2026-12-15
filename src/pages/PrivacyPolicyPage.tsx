import { PageLayout } from '@/components/layout/PageLayout'
import { useUi } from '@/lib/useUi'
import { privacyContentEn } from '@/content/privacyContent'
import { privacyContentEs } from '@/content/privacyContent.es'

const CONTENT_BY_LOCALE = { en: privacyContentEn, es: privacyContentEs }

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className='mb-4 text-body-lg font-medium text-text-primary'>{title}</h2>
    <div className='rounded-xl border border-default bg-bg-secondary p-6'>{children}</div>
  </section>
)

export const PrivacyPolicyPage = () => {
  const { locale } = useUi()
  const c = CONTENT_BY_LOCALE[locale]

  return (
    <PageLayout>
      <div className='border-b border-default px-6 pb-10 pt-10'>
        <div className='mx-auto max-w-5xl'>
          <p className='mb-2.5 text-caption font-medium uppercase tracking-widest text-accent'>
            {c.pageHeader.eyebrow}
          </p>
          <h1 className='mb-3 text-title-md font-medium text-text-primary'>{c.pageHeader.title}</h1>
          <p className='text-body-md leading-relaxed text-text-secondary'>
            {c.pageHeader.description}
          </p>
          <p className='mt-3 text-label text-text-tertiary'>
            {c.lastUpdatedLabel} {c.lastUpdated}
          </p>
        </div>
      </div>

      <main className='mx-auto max-w-5xl px-6 py-10'>
        <div className='mb-10 rounded-xl border border-default bg-bg-secondary p-6'>
          <p className='mb-2 text-body font-medium text-accent'>{c.tldr.label}</p>
          <p className='text-body-md leading-relaxed text-text-primary'>{c.tldr.body}</p>
        </div>

        <div className='flex flex-col gap-8'>
          <Section title={c.collect.title}>
            <p className='text-body leading-relaxed text-text-secondary'>{c.collect.body}</p>
          </Section>

          <Section title={c.cookies.title}>
            <p className='text-body leading-relaxed text-text-secondary'>{c.cookies.body}</p>
          </Section>

          <Section title={c.storage.title}>
            {c.storage.paragraphs.map((paragraph) => (
              <p key={paragraph} className='mb-4 text-body leading-relaxed text-text-secondary'>
                {paragraph}
              </p>
            ))}
            <div className='rounded-lg bg-bg-tertiary p-4'>
              <p className='mb-2 text-label font-medium text-text-secondary'>
                {c.storage.storedLabel}
              </p>
              <ul className='flex flex-col gap-1.5'>
                {c.storage.stored.map((item) => (
                  <li key={item} className='flex items-start gap-2 text-label text-text-secondary'>
                    <span className='mt-[3px] shrink-0 text-accent'>›</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section title={c.clear.title}>
            <p className='mb-4 text-body leading-relaxed text-text-secondary'>{c.clear.body}</p>
            <div className='flex flex-col gap-3'>
              {c.clear.browsers.map(({ browser, steps }) => (
                <div key={browser} className='rounded-lg bg-bg-tertiary px-4 py-3'>
                  <p className='mb-0.5 text-label font-medium text-text-primary'>{browser}</p>
                  <p className='font-mono text-caption text-text-tertiary'>{steps}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title={c.thirdParty.title}>
            <p className='mb-4 text-body leading-relaxed text-text-secondary'>
              {c.thirdParty.hostingBeforeLink}
              <a
                href='https://www.cloudflare.com/privacypolicy/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-accent hover:underline'
              >
                cloudflare.com/privacypolicy
              </a>
              {c.thirdParty.hostingAfterLink}
            </p>
            <p className='text-body leading-relaxed text-text-secondary'>
              {c.thirdParty.hostingBody}
            </p>
          </Section>

          <Section title={c.externalLinks.title}>
            <p className='text-body leading-relaxed text-text-secondary'>{c.externalLinks.body}</p>
          </Section>

          <Section title={c.changes.title}>
            <p className='text-body leading-relaxed text-text-secondary'>{c.changes.body}</p>
          </Section>
        </div>
      </main>
    </PageLayout>
  )
}
