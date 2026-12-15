---
title: "Formatting reference (delete me when you've read it)"
description: Every kind of element a post can use, shown once. This post is a draft, so it never appears on the live site.
date: 2026-12-14
tags: [meta, writing]
draft: true
---

This post is a cheat sheet. It is marked `draft: true`, so you'll see it while you run `npm run dev`, but it is left out of the production build entirely, title and text included. Delete the file, or copy it as a starting point for a real post.

Write a paragraph the way you'd write anywhere else. You can make text **bold** or _italic_, and link to [another page on this site](/guides/passwords-mfa) or to [an outside source](https://www.eff.org). Links to outside sites open normally and carry `rel="noopener noreferrer"`.

## Start sections with a second-level heading

Headings get an anchor automatically, so a reader can link straight to this one. The post's title is already the page's top-level heading, so begin with `##`, not `#`.

### Third-level headings work too

Use them sparingly. If a post needs a lot of them, it may want to be two posts.

## Lists

An unordered list:

- Use a password manager.
- Turn on a passkey or hardware key where you can.
- Don't reuse the password from your email anywhere else.

And an ordered one:

1. Open the app's settings.
2. Find the sign-in section.
3. Add a second factor.

## Quotes

> A quote gets a rule on the left and a larger italic type, so it can carry a line you want readers to remember.

## Code

Short commands go inline, like `gpg --list-keys`. Longer ones get a block:

```bash
# list the open ports on this machine
ss -tulpn
```

Blocks scroll sideways instead of wrapping, and there is no syntax coloring, which keeps the page light.

## Tables

| Method                | Phishing resistant | Works offline |
| --------------------- | ------------------ | ------------- |
| SMS code              | No                 | No            |
| Authenticator app     | No                 | Yes           |
| Hardware security key | Yes                | Yes           |

## Images

Put the image file in `public/blog-images/` and point to it from the post. The text in the quotes is the visible caption; the text in the brackets is the description for people who can't see the image.

![A simple diagram of a login with two steps](/blog-images/example.png 'Figure 1. The caption is optional.')

---

## Notes on writing

A line of three dashes, like the one above, draws a quiet section break. Raw HTML isn't supported: it is shown as plain text, not run, so a post can never carry a script or a tracker. Images have to be hosted on this site, because the site's security policy blocks images from anywhere else.
