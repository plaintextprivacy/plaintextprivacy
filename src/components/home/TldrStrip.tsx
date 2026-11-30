import { Link } from 'react-router-dom'
import { useUi } from '@/lib/useUi'
import { homeContentEn } from '@/content/homeContent'
import { homeContentEs } from '@/content/homeContent.es'

const content = { en: homeContentEn, es: homeContentEs }
export const TldrStrip = () => {
  const { locale, lp } = useUi()
  const { heading, actions } = content[locale].tldr

  return (
    <section className='px-6 py-6'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-5 flex items-center gap-3'>
          <h2 className='text-body-lg font-medium uppercase tracking-widest text-accent'>
            {heading}
          </h2>
          <div className='h-px flex-1 bg-border-default' />
        </div>

        <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3'>
          {actions.map(({ text, href }) => (
            <Link
              key={text}
              to={lp(href)}
              className='flex items-start gap-2.5 rounded-lg border border-default bg-bg-secondary px-3.5 py-3 text-body-lg leading-relaxed text-text-secondary transition-colors hover:border-accent hover:text-text-primary'
            >
              <span className='shrink-0 text-accent'>›</span>
              {text}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
