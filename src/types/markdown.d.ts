// Blog posts are Markdown files turned into modules by vite/markdownPosts.ts
declare module '*.md?meta' {
  const meta: import('@/lib/frontmatter').PostMeta | null
  export default meta
}

declare module '*.md' {
  const body: string
  export default body
}
