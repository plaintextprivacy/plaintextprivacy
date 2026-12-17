# Writing a blog post

Posts are Markdown files in `src/content/blog/`. Publishing is the same as the rest of the site: commit, push, deploy.

## 1. Create the file

The file name is the post's address: `src/content/blog/why-sms-codes-fail.md` is published at `/blog/why-sms-codes-fail`. Use lowercase letters, numbers and hyphens only. Pick the name carefully, because changing it later breaks links people have already shared.

**Start every unfinished post as `draft-<name>.md`** (for example `draft-why-sms-codes-fail.md`). Git ignores files that start with `draft-`, so a draft is never committed, pushed or built by the deploy, and nobody can read it on GitHub. It still previews in `npm run dev`. Drafts exist only on your computer, so keep your own backup of them.

## 2. Add the frontmatter

```
---
title: "Why text-message codes are the weakest second factor"
description: One or two sentences. This is what search results and link previews show (it is shortened to about 160 characters).
date: 2026-12-14
updated: 2027-01-03
updates: ["2027-01-03 | Corrected the price in the second paragraph."]
tags: [mfa, sim-swapping]
draft: true
---
```

| Key           | Required | Notes                                                                                                                                |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `title`       | yes      | Quote it if it contains a colon.                                                                                                     |
| `description` | yes      | Plain text, no Markdown.                                                                                                             |
| `date`        | yes      | `YYYY-MM-DD`. Posts are listed newest first by this date.                                                                            |
| `updated`     | no       | Set it when you revise a published post. It can't be earlier than `date`.                                                            |
| `updates`     | no       | Dated notes shown under the post: `["YYYY-MM-DD                                                                                      | What changed"]`. |
| `tags`        | no       | A list: `[one, two-words]`. Never shown to readers; the blog's search box matches them, and they go into the feed and page metadata. |
| `draft`       | no       | `true` keeps the post out of the production build entirely (see below).                                                              |

A typo in a key name (`discription:`), a missing field or an impossible date fails the build, and the error names the file.

## 3. Write

Start sections with `##`: the post's title is already the page's top-level heading. `src/content/blog/formatting-reference.md` shows every element a post can use (lists, quotes, code, tables, images, a section break). Copy it as a starting point.

- **Images** go in `public/blog-images/` and are linked as `![description](/blog-images/name.png "Optional caption")`. They have to be hosted on this site, because the Content-Security-Policy only allows images from `'self'`.
- **Raw HTML** isn't supported. It is shown as plain text, so a post can never carry a script or tracker.
- **Links** to other pages on the site should start with `/` (for example `/guides/passwords-mfa`) so they work without a reload and stay absolute in the RSS feed.

## Search

Once the blog has two or more posts, a search box appears above the list. It matches titles, descriptions and tags, forgives typos and accents, and keeps the query in the address (`/blog?q=vpn`) so a filtered list can be shared. Tags are the way to make a post findable by a word that isn't in its title: tag a VPN post `networking` and searching "networking" finds it, even though the word is never shown.

## 4. Preview

`npm run dev`, then open `/blog`. Drafts show up here with a "Draft" label. `/rss.xml` also works in dev.

## 5. Publish

1. Rename the file to drop the `draft-` prefix (`draft-why-sms-codes-fail.md` becomes `why-sms-codes-fail.md`). That is what makes git see it.
2. Delete the `draft: true` line (or set it to `false`).
3. Commit and push. After the deploy the post is at `/blog/<file-name>`, in the blog list, in `/rss.xml` and in the sitemap.

## What "draft" means

In `npm run dev` a draft is a normal post. In a production build its frontmatter is replaced with `null` and its text with an empty string, so an unpublished title or paragraph never reaches the JavaScript the site serves. Drafts are also left out of the feed and the sitemap.

## Revising a published post

Edit the text and add `updated: YYYY-MM-DD`. The date shows on the page, and feed readers and search engines are told the post changed.

To tell readers what changed (a correction, a new source, a changed recommendation), add an entry to `updates`:

```
updates: ["2027-01-03 | Corrected the price in the second paragraph.", "2027-02-10 | Added [the vendor's reply](https://example.org/reply)."]
```

Each entry is a date, a `|`, then the note. The notes appear under the post in an "Updates and corrections" section, oldest first, and may use links, `*emphasis*` and `**bold**`. They must be on one line, inside the brackets, and each entry in quotes. If you leave out `updated`, the newest note's date is used for it. A post with no `updates` shows no section.

## Not supported (yet)

- Spanish posts. The blog is English only: there is no `/es/blog` route (it redirects to the home page), and the language toggle is hidden on blog pages.
- Scheduling. A post with a future `date` still publishes on the next deploy.
- Syntax highlighting in code blocks.
