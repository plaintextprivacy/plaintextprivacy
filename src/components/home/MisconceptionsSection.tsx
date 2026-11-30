import { useUi } from '@/lib/useUi'
import { homeContentEn } from '@/content/homeContent'
import { homeContentEs } from '@/content/homeContent.es'

const content = { en: homeContentEn, es: homeContentEs }

export const MisconceptionsSection = () => {
  const { locale } = useUi()
  const { heading, intro, profiles } = content[locale].whoFor

  return (
    <section className='border-b border-default px-6 py-6'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-5'>
          <h2 className='text-body-lg font-medium uppercase tracking-widest text-accent'>
            {heading}
          </h2>
          <p className='text-body text-text-secondary'>{intro}</p>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          {profiles.map(({ label, description, detail }) => (
            <div
              key={label}
              className='flex flex-col gap-2.5 rounded-lg border border-default bg-bg-secondary p-5'
            >
              <p className='text-body-md font-medium text-accent'>{label}</p>
              <p className='text-body leading-relaxed text-text-primary'>{description}</p>
              <p className='text-label leading-relaxed text-text-secondary'>{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
