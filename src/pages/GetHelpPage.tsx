import { PageLayout } from '@/components/layout/PageLayout'
import { Users, Laptop, ShieldCheck, Map, BookOpen, BadgeCheck, Mail } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { useUi } from '@/lib/useUi'
import { getHelpContentEn } from '@/content/getHelpContent'
import type { ServiceKey } from '@/content/getHelpContent'
import { getHelpContentEs } from '@/content/getHelpContent.es'

const CONTENT_BY_LOCALE = { en: getHelpContentEn, es: getHelpContentEs }

const SERVICE_ICONS: Record<ServiceKey, React.ElementType> = {
  consultation: Users,
  deviceAudit: Laptop,
  riskAssessment: ShieldCheck,
  threatModeling: Map,
  training: BookOpen
}

const SectionHeader = ({ title }: { title: string }) => (
    <div className='mb-5 flex items-center gap-3'>
      <h2 className='text-ui font-medium text-text-primary'>{title}</h2>
      <div className='h-px flex-1 bg-border-default' />
    </div>
)

interface ServiceCardProps {
  icon: React.ElementType
  title: string
  description: string
}

const ServiceCard = ({ icon: Icon, title, description }: ServiceCardProps) => (
    <div className='flex gap-4 rounded-xl border border-default bg-bg-secondary p-5'>
      <div className='mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg-tertiary text-accent'>
        <Icon size={15} />
      </div>
      <div>
        <h3 className='mb-1.5 text-body-md font-medium text-text-primary'>{title}</h3>
        <p className='text-body leading-relaxed text-text-secondary'>{description}</p>
      </div>
    </div>
)

const CONTACT_EMAIL = 'plaintextprivacy@proton.me'

export const GetHelpPage = () => {
  const { locale } = useUi()
  const c = CONTENT_BY_LOCALE[locale]

  return (
      <PageLayout>
        <PageHeader
            eyebrow={c.pageHeader.eyebrow}
            title={c.pageHeader.title}
            description={c.pageHeader.description}
        />

        <div className='mx-auto max-w-5xl px-6 py-12'>
          {c.languageNote && (
              <div
                  role='note'
                  className='mb-10 rounded-lg border border-default bg-bg-secondary px-5 py-4 text-body leading-relaxed text-text-secondary'
              >
                {c.languageNote}
              </div>
          )}

          {/* services */}
          <div className='mb-10'>
            <SectionHeader title={c.offer.title} />
            <div className='flex flex-col gap-3'>
              {c.offer.services.map(({ key, title, description }) => (
                  <ServiceCard
                      key={key}
                      icon={SERVICE_ICONS[key]}
                      title={title}
                      description={description}
                  />
              ))}
            </div>
          </div>

          <div className='mb-10'>
            <SectionHeader title={c.howItWorks.title} />
            <div className='rounded-xl border border-default bg-bg-secondary p-5'>
              <div className='grid grid-cols-1 gap-5 sm:grid-cols-3'>
                {c.howItWorks.steps.map(({ step, label, detail }) => (
                    <div key={step}>
                      <p className='mb-1 text-body-md font-medium uppercase tracking-widest text-text-elevated'>
                        {step + ' '}
                        {label}
                      </p>
                      <p className='text-label leading-relaxed text-text-secondary'>{detail}</p>
                    </div>
                ))}
              </div>
            </div>
          </div>

          <div className='mb-10'>
            <SectionHeader title={c.pricing.title} />
            <div className='rounded-xl border border-default bg-bg-secondary p-5'>
              <p className='mb-4 text-body-md leading-relaxed text-text-secondary'>
                {c.pricing.intro.before}
                <span className='font-medium text-text-primary'>{c.pricing.intro.emphasis}</span>
                {c.pricing.intro.after}
              </p>
              <div className='flex flex-wrap gap-4'>
                {c.pricing.ranges.map(({ label, range }) => (
                    <div
                        key={label}
                        className='flex-1 min-w-[160px] rounded-lg border border-default bg-bg-tertiary px-4 py-3'
                    >
                      <p className='text-caption font-medium uppercase tracking-wide text-text-tertiary'>
                        {label}
                      </p>
                      <p className='mt-1 text-body font-medium text-text-primary'>{range}</p>
                    </div>
                ))}
              </div>
              <p className='mt-4 text-label text-text-tertiary'>{c.pricing.note}</p>
            </div>
          </div>

          <div className='mb-10'>
            <SectionHeader title={c.background.title} />
            <div className='rounded-xl border border-default bg-bg-secondary p-5'>
              <div className='mb-4 flex flex-wrap gap-2'>
                {c.background.credentials.map((label) => (
                    <span
                        key={label}
                        className='inline-flex items-center gap-1.5 rounded-full border border-default bg-bg-tertiary px-3 py-1 text-label text-text-secondary'
                    >
                  <BadgeCheck size={11} className='text-accent' />
                      {label}
                </span>
                ))}
              </div>
              <p className='text-body leading-relaxed text-text-secondary'>{c.background.body}</p>
            </div>
          </div>

          {/* cta */}
          <div className='rounded-xl border border-accent bg-accent-muted p-6 text-center'>
            <h2 className='mb-2 text-heading-sm font-medium text-text-primary'>{c.cta.heading}</h2>
            <p className='mb-5 text-body text-text-secondary'>{c.cta.body}</p>
            <a
                href={`mailto:${CONTACT_EMAIL}`}
                className='inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-body font-medium text-black transition-opacity hover:opacity-90'
            >
              <Mail size={14} />
              {CONTACT_EMAIL}
            </a>
            <p className='mt-4 text-caption text-text-tertiary'>{c.cta.responseTime}</p>
          </div>
        </div>
      </PageLayout>
  )
}