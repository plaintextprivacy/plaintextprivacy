export type ApproachKey = 'audience' | 'risk' | 'meets' | 'limitations'

// a sentence that contains a link: before + <link>linkText</link> + after
export interface LinkedText {
  before: string
  linkText: string
  after: string
}

export interface AboutContent {
  pageHeader: { eyebrow: string; title: string; description: string }
  why: { title: string; paragraphs: string[] }
  approach: {
    title: string
    cards: Array<{ key: ApproachKey; title: string; body: string }>
  }
  whoBehind: {
    title: string
    paragraphs: string[]
    resources: LinkedText
  }
  contribute: {
    title: string
    intro: LinkedText
    items: Array<{ title: string; description: string }>
    github: { title: string; body: string }
  }
  disclaimer: { title: string; paragraphs: string[] }
}

export const aboutContentEn: AboutContent = {
  pageHeader: {
    eyebrow: 'About',
    title: 'About Plaintext Privacy',
    description:
      'An independent project built out of the belief that everyone should have the right to control their personal information. You deserve to control access to your data – who gets it, when it’s given, how it’s used, and for how long. These guides focus on data privacy but they often veer into cybersecurity. While security and privacy are not synonymous, good digital hygiene will go a long way in protecting your personal privacy.'
  },
  why: {
    title: 'Why we\'re here',
    paragraphs: [
      "Plaintext Privacy exists because digital privacy shouldn't require a computer science degree to navigate. The information is out there, but most of it is written for an audience who already knows what they're doing.",
      "Plaintext Privacy is a combination of personal interest, professional experience, and an understanding of what's at stake with mass surveillance. Corporations profit from your data, governments purchase your data from those corporations, and then bad actors get their hands on it to exploit it further. The people most harmed are often those with the least resources to protect themselves.",
      "It's impossible for everyone to obtain 100% privacy in such a digitally connected world. The steps outlined in these guides are designed to mitigate your data exposure, but they aren't perfect. You don't need to do everything in these guides, and you don't need to be perfect. Fighting for your right to data privacy, even in the smallest way, is worth the effort."
    ]
  },
  approach: {
    title: 'Our approach',
    cards: [
      {
        key: 'audience',
        title: 'Audience-focused',
        body: 'Every guide is written with a non-technical audience in mind. We explain what to do and why so you can make informed decisions.'
      },
      {
        key: 'risk',
        title: 'Risk-rated for relevance',
        body: 'Every setting is rated based on real-world impact. This is to help you prioritize what to address first.'
      },
      {
        key: 'meets',
        title: "Meets you where you're at",
        body: "Start where you're comfortable and do what you can from there. Even completing one or two recommendations can make a huge difference in protecting your data privacy."
      },
      {
        key: 'limitations',
        title: 'Clear on limitations',
        body: 'Privacy and security often come with trade-offs on convenience, which makes them difficult to commit to in practice. Choosing convenience where you need to will ensure the actions you take stick in the long run.'
      }
    ]
  },
  whoBehind: {
    title: "Who's behind this",
    paragraphs: [
      "Plaintext Privacy is a passion project brought to you through hundreds of hours of research and industry experience. It's maintained by one person in their spare time.",
      'The author chooses to remain (mostly) anonymous.'
    ],
    resources: {
      before:
        'All research is sourced from primary documentation, news articles, and blog posts, many of which are listed on our ',
      linkText: 'Resources page',
      after: '.'
    }
  },
  contribute: {
    title: 'How to contribute',
    intro: {
      before:
        "Because this site is maintained by one person, things will occasionally be outdated, incomplete, or wrong. If you've noticed something that needs fixing, please email us or submit a pull request on our ",
      linkText: 'Github',
      after: '.'
    },
    items: [
      {
        title: 'Outdated content',
        description:
          'Privacy settings and app interfaces change frequently. If a step-by-step instruction no longer matches what you see on your device, please flag it.'
      },
      {
        title: 'Missing guides or settings',
        description:
          "If there's a device, app, or privacy topic you think should be covered and isn't, that feedback helps prioritize what gets built next."
      },
      {
        title: 'Factual corrections',
        description: 'Report any inaccuracies via a Github pull request or by emailing us.'
      },
      {
        title: 'New resources',
        description:
          'Know of an organization, tool, or guide that belongs on the Resources page? Please reach out and let us know why they should be included.'
      }
    ],
    github: {
      title: 'Contribute via GitHub',
      body: 'The content for this site lives in JSON files that are easy to edit. No coding knowledge is required to fix a typo or update a settings path. Pull requests and issues are welcome.'
    }
  },
  disclaimer: {
    title: 'Disclaimer',
    paragraphs: [
      "The information on this site is provided for educational purposes only and does not constitute legal, security, or professional advice. What's appropriate for one person's personal situation may not be appropriate for another's.",
      'We have no financial relationship with any product, service, or organization mentioned on this site. Recommendations are based solely on independent research and publicly available information.',
      "Be sure to research any privacy measures you implement. Don't just take an internet stranger's word for it!"
    ]
  }
}
