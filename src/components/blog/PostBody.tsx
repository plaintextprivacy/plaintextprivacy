import { useMemo } from 'react'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router-dom'
import './blog.css'

/** the plain text inside a heading's children, for building its anchor */
const textOf = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return textOf((node.props as { children?: ReactNode }).children)
  }
  return ''
}

/** "Why SMS codes fail" -> "why-sms-codes-fail" */
export const headingSlug = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/[\s-]+/g, '-') || 'section'

const isExternal = (href: string): boolean => /^https?:\/\//i.test(href)

const linkClass =
  'text-accent underline decoration-1 underline-offset-4 hover:decoration-2 [overflow-wrap:anywhere]'

/**
 * Builds the element map for one post. Heading ids are cached by where the heading sits in the
 * source, so rendering the same heading twice (React does this in development) gives it the
 * same id both times, and two headings with the same text get "-1", "-2" and so on
 */
const buildComponents = (): Components => {
  const idByOffset = new Map<number, string>()
  const used = new Map<string, number>()

  const idFor = (text: string, offset: number | undefined): string => {
    if (offset !== undefined && idByOffset.has(offset)) return idByOffset.get(offset)!
    const base = headingSlug(text)
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count}`
    if (offset !== undefined) idByOffset.set(offset, id)
    return id
  }

  const heading =
    (Tag: 'h2' | 'h3' | 'h4', className: string): Components['h2'] =>
    ({ node, children }) => {
      const text = textOf(children)
      const id = idFor(text, node?.position?.start.offset)
      return (
        <Tag id={id} className={`blog-heading blog-display scroll-mt-24 ${className}`}>
          {children}
          <a
            href={`#${id}`}
            className='blog-anchor ml-2 text-text-tertiary no-underline transition-opacity hover:text-accent'
            aria-label={`Link to this section: ${text}`}
          >
            #
          </a>
        </Tag>
      )
    }

  return {
    // the post's title is the page's h1, so a "# Heading" in the text is treated as a section heading
    h1: heading('h2', 'mt-14 text-[1.75rem] font-semibold leading-snug tracking-tight'),
    h2: heading('h2', 'mt-14 text-[1.75rem] font-semibold leading-snug tracking-tight'),
    h3: heading('h3', 'mt-10 text-[1.35rem] font-semibold leading-snug'),
    h4: heading('h4', 'mt-8 text-lg font-semibold leading-snug'),

    p: ({ node, children }) => {
      // an image on its own line becomes a <figure> (with its title as the caption), which can't
      // sit inside a <p>. An image in the middle of a sentence stays a plain inline <img>
      const only = node?.children.length === 1 ? node.children[0] : undefined
      if (only && 'tagName' in only && only.tagName === 'img') {
        const { src, alt, title } = only.properties as {
          src?: string
          alt?: string
          title?: string
        }
        return (
          <figure className='my-10'>
            <img
              src={src}
              alt={alt ?? ''}
              loading='lazy'
              decoding='async'
              className='w-full rounded-lg border border-default'
            />
            {title && (
              <figcaption className='mt-3 text-center font-sans text-sm text-text-tertiary'>
                {title}
              </figcaption>
            )}
          </figure>
        )
      }
      return <p className='mt-6'>{children}</p>
    },

    a: ({ href = '', children }) => {
      if (href.startsWith('/')) {
        return (
          <Link to={href} className={linkClass}>
            {children}
          </Link>
        )
      }
      return (
        <a
          href={href}
          className={linkClass}
          {...(isExternal(href) ? { rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </a>
      )
    },

    ul: ({ children }) => (
      // solid bullet, then hollow for a nested list, then square for one below that
      <ul className='mt-6 list-disc space-y-2 pl-6 marker:text-accent [&_ul]:list-[circle] [&_ul_ul]:list-[square]'>
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className='mt-6 list-decimal space-y-2 pl-6 marker:text-accent'>{children}</ol>
    ),
    li: ({ children }) => <li className='pl-1 [&>ol]:mt-2 [&>ul]:mt-2'>{children}</li>,

    blockquote: ({ children }) => (
      <blockquote className='my-10 border-l-2 border-accent pl-6 text-[1.3rem] italic leading-relaxed [&>p:first-child]:mt-0'>
        {children}
      </blockquote>
    ),

    hr: () => <hr className='blog-rule my-14' />,

    strong: ({ children }) => <strong className='font-semibold'>{children}</strong>,

    pre: ({ children }) => (
      <pre className='blog-mono my-8 overflow-x-auto rounded-lg border border-default bg-secondary p-5 text-sm leading-relaxed text-text-primary'>
        {children}
      </pre>
    ),

    img: ({ src, alt }) => (
      <img src={src} alt={alt ?? ''} loading='lazy' decoding='async' className='inline rounded' />
    ),

    table: ({ children }) => (
      <div className='my-8 overflow-x-auto'>
        <table className='w-full border-collapse font-sans text-base'>{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className='border-b border-default px-3 py-2 text-left font-medium text-text-secondary'>
        {children}
      </th>
    ),
    td: ({ children }) => <td className='border-b border-subtle px-3 py-2 align-top'>{children}</td>
  }
}

interface PostBodyProps {
  markdown: string
}

/**
 * Renders a post's Markdown. Raw HTML in a post is shown as text, not run, and javascript: links are
 * dropped by react-markdown, so a post can only ever produce the elements mapped above
 */
export const PostBody = ({ markdown }: PostBodyProps) => {
  const components = useMemo(buildComponents, [markdown])

  return (
    <div className='text-[1.125rem] leading-[1.75] text-text-primary [&>*:first-child]:mt-0'>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
