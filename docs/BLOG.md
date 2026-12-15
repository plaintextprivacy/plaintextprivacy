# Writing a blog post

Posts are Markdown files in `src/content/blog/`. Publishing is the same as the rest of the site: commit, push, deploy.

## 1. Create the file

The file name is the post's address: `src/content/blog/why-sms-codes-fail.md` is published at `/blog/why-sms-codes-fail`. Use lowercase letters, numbers and hyphens only. Pick the name carefully, because changing it later breaks links people have already shared.

## 2. Add the frontmatter

```
---
title: "Why text-message codes are the weakest second factor"
description: One or two sentences. This is what search results and link previews show (it is shortened to about 160 characters).
date: 2026-12-14
updated: 2027-01-03
tags: [mfa, sim-swapping]
draft: true
---
```

| Key           | Required | Notes                                                                     |
| ------------- | -------- | ------------------------------------------------------------------------- |
| `title`       | yes      | Quote it if it contains a colon.                                          |
| `description` | yes      | Plain text, no Markdown.                                                  |
| `date`        | yes      | `YYYY-MM-DD`. Posts are listed newest first by this date.                 |
| `updated`     | no       | Set it when you revise a published post. It can't be earlier than `date`. |
| `tags`        | no       | A list: `[one, two-words]`. Shown as labels and added to the feed.        |
| `draft`       | no       | `true` keeps the post out of the production build entirely (see below).   |

A typo in a key name (`discription:`), a missing field or an impossible date fails the build, and the error names the file.

## 3. Write

Start sections with `##`: the post's title is already the page's top-level heading. `src/content/blog/formatting-reference.md` shows every element a post can use (lists, quotes, code, tables, images, a section break). Copy it as a starting point.

- **Images** go in `public/blog-images/` and are linked as `![description](/blog-images/name.png "Optional caption")`. They have to be hosted on this site, because the Content-Security-Policy only allows images from `'self'`.
- **Raw HTML** isn't supported. It is shown as plain text, so a post can never carry a script or tracker.
- **Links** to other pages on the site should start with `/` (for example `/guides/passwords-mfa`) so they work without a reload and stay absolute in the RSS feed.

## 4. Preview

`npm run dev`, then open `/blog`. Drafts show up here with a "Draft" label. `/rss.xml` also works in dev.

## 5. Publish

1. Delete the `draft: true` line (or set it to `false`).
2. Commit and push. After the deploy the post is at `/blog/<file-name>`, in the blog list, in `/rss.xml` and in the sitemap.

## What "draft" means

In `npm run dev` a draft is a normal post. In a production build its frontmatter is replaced with `null` and its text with an empty string, so an unpublished title or paragraph never reaches the JavaScript the site serves. Drafts are also left out of the feed and the sitemap.

## Revising a published post

Edit the text and add `updated: YYYY-MM-DD`. The date shows on the page, and feed readers and search engines are told the post changed.

## Not supported (yet)

- Spanish posts. The blog is English only: there is no `/es/blog` route (it redirects to the home page), and the language toggle is hidden on blog pages.
- Scheduling. A post with a future `date` still publishes on the next deploy.
- Syntax highlighting in code blocks.
