import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { formatPostDate } from '@/lib/blog'
import type { PostUpdate } from '@/lib/frontmatter'
import { blogContent as c } from '@/content/blogContent'

const components: Components = {
  p: ({ children }) => <>{children}</>,
  a: ({ href = '', children }) => {
    const external = /^https?:\/\//i.test(href)
    return (
      <a
        href={href}
        className='text-accent underline underline-offset-4 [overflow-wrap:anywhere]'
        {...(external ? { rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }
}

/** the dated corrections and changes listed at the bottom of a post; nothing shows without any */
export const PostUpdates = ({ updates = [] }: { updates?: PostUpdate[] }) => {
  if (updates.length === 0) return null
  return (
    <section aria-labelledby='post-updates' className='mt-16'>
      <h2
        id='post-updates'
        className='blog-mono text-caption uppercase tracking-widest text-text-tertiary'
      >
        {c.updatesTitle}
      </h2>
      <ul className='mt-4 space-y-4'>
        {updates.map((u, i) => (
          <li key={`${u.date}-${i}`} className='leading-relaxed text-text-secondary'>
            <time
              dateTime={u.date}
              className='blog-mono mr-3 text-caption uppercase tracking-wider text-text-primary'
            >
              {formatPostDate(u.date)}
            </time>
            <ReactMarkdown
              allowedElements={['p', 'a', 'em', 'strong', 'code']}
              unwrapDisallowed
              components={components}
            >
              {u.text}
            </ReactMarkdown>
          </li>
        ))}
      </ul>
    </section>
  )
}
