import { Link } from 'react-router-dom'
import { PageLayout } from '@/components/layout/PageLayout'
import { POSTS, formatPostDate, postPath } from '@/lib/blog'
import { blogContent as c } from '@/content/blogContent'
import { BLOG_INFO } from '@/content/blogInfo'
import '@/components/blog/blog.css'
import '../components/blog/fonts'

/**
 * The blog's front page: a masthead and a plain list, newest first
 * It deliberately has none of the guide pages' header band, cards or filters
 */
export const BlogIndexPage = () => (
  <PageLayout>
    <div className='px-6 pb-28 pt-16 sm:pt-24'>
      <div className='mx-auto max-w-2xl'>
        <header>
          <p className='blog-mono text-caption uppercase tracking-[0.25em] text-text-accent'>
            {c.eyebrow}
          </p>
          <h1 className='blog-display mt-5 text-[2.5rem] font-semibold leading-[1.1] tracking-tight text-text-primary sm:text-[3.25rem]'>
            {c.title}
          </h1>
          <p className='blog-display mt-5 text-xl leading-relaxed text-text-secondary'>
            {c.tagline}
          </p>
          <a
            href={BLOG_INFO.feedPath}
            aria-label={c.rssAria}
            className='blog-mono mt-6 inline-block text-caption uppercase tracking-widest text-text-tertiary underline underline-offset-4 hover:text-accent'
          >
            {c.rss}
          </a>
        </header>

        {POSTS.length === 0 ? (
          <p className='mt-20 text-xl italic text-text-secondary'>{c.noPosts}</p>
        ) : (
          <ol className='mt-16 border-t border-default'>
            {POSTS.map((post) => (
              <li key={post.slug} className='border-b border-default'>
                <article className='py-10'>
                  <p className='blog-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-caption uppercase tracking-wider text-text-tertiary'>
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                    <span aria-hidden='true'>·</span>
                    <span>{c.readingTime(post.readingMinutes)}</span>
                    {post.draft && (
                      <span className='rounded-sm border border-default px-1.5 py-px text-text-accent'>
                        {c.draft}
                      </span>
                    )}
                  </p>
                  <h2 className='blog-display mt-3 text-[1.75rem] font-semibold leading-snug tracking-tight text-text-primary'>
                    <Link
                      to={postPath(post.slug)}
                      className='decoration-1 underline-offset-4 hover:text-accent hover:underline'
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className='mt-3 text-lg leading-relaxed text-text-secondary'>
                    {post.description}
                  </p>
                  {post.tags.length > 0 && (
                    <ul className='blog-mono mt-4 flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-tertiary'>
                      {post.tags.map((tag) => (
                        <li key={tag}>#{tag}</li>
                      ))}
                    </ul>
                  )}
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  </PageLayout>
)
