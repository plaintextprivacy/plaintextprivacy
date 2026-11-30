import { Link } from 'react-router-dom'
import { Shield, Heart, GitPullRequest, AlertCircle, BookOpen } from 'lucide-react'
import { PageLayout } from '@/components/layout/PageLayout'
import { PageHeader } from '@/components/layout/PageHeader'
import { useUi } from '@/lib/useUi'
import { aboutContentEn } from '@/content/aboutContent'
import type { ApproachKey } from '@/content/aboutContent'
import { aboutContentEs } from '@/content/aboutContent.es'

const CONTENT_BY_LOCALE = { en: aboutContentEn, es: aboutContentEs }

// icons and accent colors aren't language-specific, so they stay out of the content files
const APPROACH_STYLE: Record<ApproachKey, { icon: React.ElementType; accentColor: string }> = {
  audience: { icon: BookOpen, accentColor: 'var(--color-accent)' },
  risk: { icon: Shield, accentColor: 'var(--color-teal)' },
  meets: { icon: Heart, accentColor: 'var(--color-risk-high)' },
  limitations: { icon: AlertCircle, accentColor: 'var(--color-info)' }
}

const SectionHeader = ({ title }: { title: string }) => (
  <div className='mb-5 flex items-center gap-3'>
    <h2 className='text-ui font-medium text-text-primary'>{title}</h2>
    <div className='h-px flex-1 bg-border-default' />
  </div>
)

const InfoCard = ({
  icon: Icon,
  title,
  children,
  accentColor = 'var(--color-accent)'
}: {
  icon: React.ElementType
  title: string
  children: React.ReactNode
  accentColor?: string
}) => (
  <div className='rounded-xl border border-default bg-bg-secondary p-5'>
    <div className='mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-bg-tertiary'>
      <Icon size={15} style={{ color: accentColor }} />
    </div>
    <h3 className='mb-2 text-body-md font-medium text-text-primary'>{title}</h3>
    <div className='text-body leading-relaxed text-text-secondary'>{children}</div>
  </div>
)

const ContributeItem = ({ title, description }: { title: string; description: string }) => (
  <div className='flex gap-3 border-b border-default py-4 last:border-b-0'>
    <span className='text-accent'>›</span>
    <div>
      <p className='mb-1 text-body font-medium text-text-primary'>{title}</p>
      <p className='text-body leading-relaxed text-text-secondary'>{description}</p>
    </div>
  </div>
)

export const AboutPage = () => {
  const { locale, lp } = useUi()
  const c = CONTENT_BY_LOCALE[locale]

  return (
    <PageLayout>
      <PageHeader
        eyebrow={c.pageHeader.eyebrow}
        title={c.pageHeader.title}
        description={c.pageHeader.description}
      />

      <main className='mx-auto max-w-5xl px-6 py-10'>
        <section className='mb-12'>
          <SectionHeader title={c.why.title} />
          <div className='flex flex-col gap-4 rounded-xl border border-default bg-bg-secondary p-6'>
            {c.why.paragraphs.map((text) => (
              <p key={text} className='text-body leading-relaxed text-text-secondary'>
                {text}
              </p>
            ))}
          </div>
        </section>

        <section className='mb-12'>
          <SectionHeader title={c.approach.title} />
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            {c.approach.cards.map(({ key, title, body }) => (
              <InfoCard
                key={key}
                icon={APPROACH_STYLE[key].icon}
                title={title}
                accentColor={APPROACH_STYLE[key].accentColor}
              >
                {body}
              </InfoCard>
            ))}
          </div>
        </section>

        <section className='mb-12'>
          <SectionHeader title={c.whoBehind.title} />
          <div className='flex flex-col gap-4 rounded-xl border border-default bg-bg-secondary p-6'>
            {c.whoBehind.paragraphs.map((text) => (
              <p key={text} className='text-body leading-relaxed text-text-secondary'>
                {text}
              </p>
            ))}
            <p className='text-body leading-relaxed text-text-secondary'>
              {c.whoBehind.resources.before}
              <Link to={lp('/resources')} className='text-accent hover:underline'>
                {c.whoBehind.resources.linkText}
              </Link>
              {c.whoBehind.resources.after}
            </p>
          </div>
        </section>

        <section className='mb-12'>
          <SectionHeader title={c.contribute.title} />
          <p className='mb-5 text-body leading-relaxed text-text-secondary'>
            {c.contribute.intro.before}
            <a
              href='https://github.com/plaintextprivacy/plaintextprivacy'
              target='_blank'
              rel='noopener noreferrer'
              className='text-accent hover:underline'
              onClick={(e) => e.stopPropagation()}
            >
              {c.contribute.intro.linkText}
            </a>
            {c.contribute.intro.after}
          </p>
          <div className='rounded-xl border border-default bg-bg-secondary px-6'>
            {c.contribute.items.map(({ title, description }) => (
              <ContributeItem key={title} title={title} description={description} />
            ))}
          </div>

          <div className='mt-4 flex items-start gap-3 rounded-xl border border-default bg-bg-secondary p-5'>
            <GitPullRequest size={16} className='mt-0.5 shrink-0 text-accent' />
            <div>
              <p className='mb-1 text-body font-medium text-text-primary'>
                {c.contribute.github.title}
              </p>
              <p className='text-body leading-relaxed text-text-secondary'>
                {c.contribute.github.body}
              </p>
            </div>
          </div>
        </section>

        <section>
          <SectionHeader title={c.disclaimer.title} />
          <div className='flex flex-col gap-3 rounded-xl border border-default bg-bg-secondary p-6'>
            {c.disclaimer.paragraphs.map((text) => (
              <p key={text} className='text-body leading-relaxed text-text-secondary'>
                {text}
              </p>
            ))}
          </div>
        </section>
      </main>
    </PageLayout>
  )
}
