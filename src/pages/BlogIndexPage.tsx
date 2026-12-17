import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { PageLayout } from '@/components/layout/PageLayout'
import { POSTS, formatPostDate, postPath } from '@/lib/blog'
import { createPostSearch } from '@/lib/searchPosts'
import { blogContent as c } from '@/content/blogContent'
import { BLOG_INFO } from '@/content/blogInfo'
import '@/components/blog/blog.css'
import '../components/blog/fonts'

// a search box is only worth showing once there is something to search through
const SEARCH_FROM = 2

/**
 * The blog's front page: a masthead and a plain list, newest first, with a quiet search line
 * once there are a few posts. Tags are never shown to readers, but the search matches them.
 * The query lives in the address (?q=) so the back button from a post returns to the same list
 */
export const BlogIndexPage = () => {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const search = useMemo(() => createPostSearch(POSTS), [])
  const posts = useMemo(() => search(query), [search, query])
  const searching = query.trim().length > 0

  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true })

  return (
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

          {POSTS.length >= SEARCH_FROM && (
            <div className='mt-12'>
              <div className='relative'>
                <input
                  type='search'
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  aria-label={c.searchLabel}
                  autoComplete='off'
                  spellCheck={false}
                  className='blog-mono w-full appearance-none border-0 border-b border-default bg-transparent py-2 pr-8 text-body-md text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none'
                />
                {searching && (
                  <button
                    type='button'
                    onClick={() => setQuery('')}
                    aria-label={c.clearSearch}
                    className='absolute right-0 top-1/2 -translate-y-1/2 p-1 text-text-tertiary hover:text-text-primary'
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <p role='status' className='sr-only'>
                {searching ? c.resultCount(posts.length) : ''}
              </p>
            </div>
          )}

          {POSTS.length === 0 ? (
            <p className='mt-20 text-xl italic text-text-secondary'>{c.noPosts}</p>
          ) : posts.length === 0 ? (
            <p className='mt-12 text-xl italic text-text-secondary'>{c.noResults(query.trim())}</p>
          ) : (
            <ol
              className={
                // the search line is already the rule above the first post; without a search box the list draws its own
                POSTS.length >= SEARCH_FROM ? 'mt-8' : 'mt-16 border-t border-default'
              }
            >
              {posts.map((post) => (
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
                  </article>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </PageLayout>
  )
}
