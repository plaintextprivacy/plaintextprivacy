export interface PrivacyContent {
  pageHeader: { eyebrow: string; title: string; description: string }
  lastUpdatedLabel: string
  lastUpdated: string
  tldr: { label: string; body: string }
  collect: { title: string; body: string }
  cookies: { title: string; body: string }
  storage: {
    title: string
    paragraphs: string[]
    storedLabel: string
    stored: string[]
  }
  clear: {
    title: string
    body: string
    // menu paths are written the way the browser shows them in that language
    browsers: Array<{ browser: string; steps: string }>
  }
  thirdParty: {
    title: string
    // the Cloudflare policy link sits between these two
    hostingBeforeLink: string
    hostingAfterLink: string
    hostingBody: string
  }
  externalLinks: { title: string; body: string }
  changes: { title: string; body: string }
}

export const privacyContentEn: PrivacyContent = {
  pageHeader: {
    eyebrow: 'Privacy policy',
    title: 'Our privacy policy',
    description:
      'We built this site to help you improve your data privacy. It would be pretty hypocritical to collect yours.'
  },
  lastUpdatedLabel: 'Last updated:',
  lastUpdated: 'May 2026',
  tldr: {
    label: 'TL;DR',
    body: 'We collect nothing about you. No analytics, no cookies, no tracking, no accounts, no servers receiving your data. The only data stored is your checklist and survey progress, which is saved locally in your browser and never sent anywhere.'
  },
  collect: {
    title: 'What we collect',
    body: 'Nothing. We do not collect, store, or transmit any of your information.'
  },
  cookies: {
    title: 'Cookies',
    body: 'We do not use cookies for tracking or preferences. We do not use advertisers.'
  },
  storage: {
    title: 'localStorage: checklist progress & risk assessment',
    paragraphs: [
      "This is the only data stored by this site. When you check off items on a guide, your progress is saved to your browser's localStorage so it's still there when you come back. If you complete the risk assessment, your answers and result are also saved locally. None of this ever leaves your browser.",
      "localStorage is different from cookies. It's a small amount of data your browser keeps on your device, accessible only by this site, and only within your browser. Think of it like a notepad your browser keeps for you locally."
    ],
    storedLabel: "What's stored:",
    stored: [
      'A list of which checklist items you have marked as complete, per guide',
      'Keys are prefixed with pg_progress_ followed by the guide name',
      'Example: pg_progress_iphone stores your iPhone guide progress',
      'No personal information is ever included'
    ]
  },
  clear: {
    title: 'How to clear your progress data',
    body: "Since your progress is stored locally in your browser, you can clear it at any time through your browser's built-in tools by clearing your cache & cookies.",
    browsers: [
      {
        browser: 'Chrome / Brave',
        steps: 'Settings → Privacy and security → Clear browsing data → Site data'
      },
      {
        browser: 'Firefox',
        steps: 'Settings → Privacy & Security → Cookies and Site Data → Clear Data'
      },
      {
        browser: 'Safari (Mac)',
        steps: 'Settings → Privacy → Manage Website Data → Remove All'
      },
      {
        browser: 'Safari (iPhone)',
        steps: 'iPhone Settings → Apps → Safari → Advanced → Website Data → Remove All'
      }
    ]
  },
  thirdParty: {
    title: 'Third-party services',
    hostingBeforeLink:
      "This site is hosted on Cloudflare Pages. Cloudflare may process your IP address and browser information as part of serving the site and protecting against abuse. This is standard for any website host and is outside our control. You can read Cloudflare's privacy policy at ",
    hostingAfterLink: '.',
    hostingBody:
      'Beyond hosting, this site loads no external scripts, fonts, analytics, or resources from any third party. Everything is served from the same Cloudflare Pages domain. There are no calls to Google, Meta, or any advertising network.'
  },
  externalLinks: {
    title: 'External links',
    body: 'This site links to external resources including the EFF, Privacy Guides, and others. When you click an external link, you leave this site and the privacy practices of the destination site apply. We recommend reviewing the privacy policy of any site before sharing personal information with it.'
  },
  changes: {
    title: 'Changes to this policy',
    body: 'If this policy changes in a significant way - for example, if a hosting change introduces new data processing - the last updated date at the top of this page will reflect that. We will never introduce advertising, analytics, or account systems without stating it clearly.'
  }
}
