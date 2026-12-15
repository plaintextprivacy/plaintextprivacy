import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PageLayout } from '@/components/layout/PageLayout'
import { PostBody } from '@/components/blog/PostBody'
import { POSTS, adjacentPosts, formatPostDate, getPost, loadPostBody, postPath } from '@/lib/blog'
import { blogContent as c } from '@/content/blogContent'
import { BLOG_INFO } from '@/content/blogInfo'
import '@/components/blog/blog.css'
import '../components/blog/fonts'

type Body = { slug: string; text: string } | { slug: string; error: true }

/** one post: a narrow reading column with no sidebar, progress tracking or checklists */
export const BlogPostPage = () => {
  const { slug = '' } = useParams<{ slug: string }>()
  const post = getPost(slug)
  const [body, setBody] = useState<Body | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadPostBody(slug)
      .then((text) => {
        if (!cancelled) setBody(text === null ? { slug, error: true } : { slug, text })
      })
      .catch(() => {
        if (!cancelled) setBody({ slug, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [slug, attempt])

  if (!post) return <Navigate to='/blog' replace />

  // a body left over from the previous post is never shown under this post's title
  const current = body && body.slug === slug ? body : null
  const { newer, older } = adjacentPosts(POSTS, slug)

  return (
    <PageLayout>
      <article className='px-6 pb-24 pt-12 sm:pt-16'>
        <div className='mx-auto max-w-[42rem]'>
          <Link
            to='/blog'
            className='blog-mono text-caption uppercase tracking-widest text-text-tertiary hover:text-accent'
          >
            ← {c.allPosts}
          </Link>

          <header className='mt-10'>
            <h1 className='blog-display text-[2.25rem] font-semibold leading-[1.12] tracking-tight text-text-primary sm:text-[3rem]'>
              {post.title}
            </h1>
            <p className='blog-display mt-5 text-xl leading-relaxed text-text-secondary'>
              {post.description}
            </p>
            <p className='blog-mono mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption uppercase tracking-wider text-text-tertiary'>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden='true'>·</span>
              <span>{c.readingTime(post.readingMinutes)}</span>
              {post.draft && (
                <span className='rounded-sm border border-default px-1.5 py-px text-text-accent'>
                  {c.draft}
                </span>
              )}
            </p>
            {post.updated && (
              <p className='blog-mono mt-2 text-caption uppercase tracking-wider text-text-tertiary'>
                <time dateTime={post.updated}>{c.updated(formatPostDate(post.updated))}</time>
              </p>
            )}
            {post.tags.length > 0 && (
              <ul className='blog-mono mt-4 flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-tertiary'>
                {post.tags.map((tag) => (
                  <li key={tag}>#{tag}</li>
                ))}
              </ul>
            )}
          </header>

          <hr className='mb-10 mt-10 border-default' />

          {current && 'text' in current ? (
            <PostBody markdown={current.text} />
          ) : current ? (
            <div role='alert' className='text-lg text-text-secondary'>
              <p>{c.loadError}</p>
              <button
                type='button'
                onClick={() => {
                  setBody(null)
                  setAttempt((n) => n + 1)
                }}
                className='mt-4 text-accent underline underline-offset-4'
              >
                {c.retry}
              </button>
            </div>
          ) : (
            <p className='min-h-[40vh] text-lg italic text-text-tertiary'>{c.loading}</p>
          )}

          <hr className='blog-rule mt-16' />

          <aside className='mt-12 rounded-lg border border-default bg-secondary p-6'>
            <p className='blog-display text-lg font-semibold text-text-primary'>{c.footerTitle}</p>
            <p className='mt-2 leading-relaxed text-text-secondary'>{c.footerBody}</p>
            <a
              href={BLOG_INFO.feedPath}
              className='blog-mono mt-4 inline-block text-caption uppercase tracking-widest text-accent underline underline-offset-4'
            >
              {c.rss}
            </a>
          </aside>

          {(newer || older) && (
            <nav
              aria-label={c.moreNav}
              className='mt-12 grid gap-6 border-t border-default pt-8 sm:grid-cols-2'
            >
              {older && (
                <Link to={postPath(older.slug)} className='group block'>
                  <span className='blog-mono text-caption uppercase tracking-widest text-text-tertiary'>
                    ← {c.older}
                  </span>
                  <span className='blog-display mt-2 block text-lg font-semibold leading-snug text-text-primary group-hover:text-accent'>
                    {older.title}
                  </span>
                </Link>
              )}
              {newer && (
                <Link
                  to={postPath(newer.slug)}
                  className='group block sm:col-start-2 sm:text-right'
                >
                  <span className='blog-mono text-caption uppercase tracking-widest text-text-tertiary'>
                    {c.newer} →
                  </span>
                  <span className='blog-display mt-2 block text-lg font-semibold leading-snug text-text-primary group-hover:text-accent'>
                    {newer.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </article>
    </PageLayout>
  )
}
