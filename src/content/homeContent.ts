export interface HomeAction {
  text: string
  href: string
}

export interface HomeProfile {
  label: string
  description: string
  detail: string
}

export interface HomeContent {
  hero: {
    badge: string
    titleBefore: string
    titleHighlight: string
    description: string
    primaryCta: string
    secondaryCta: string
  }
  blurb: {
    newGuide: string
    updated: (date: string) => string
  }
  tldr: {
    heading: string
    actions: HomeAction[]
  }
  featured: {
    heading: string
    seeAll: string
    itemsCovered: (count: number) => string
    assessment: { title: string; body: string; cta: string }
  }
  whoFor: {
    heading: string
    intro: string
    profiles: HomeProfile[]
  }
}

export const homeContentEn: HomeContent = {
  hero: {
    badge: 'Your guide to digital privacy',
    titleBefore: 'Take back control of your',
    titleHighlight: 'digital privacy',
    description:
      'Simple and comprehensive guides to help you configure privacy and security settings for your devices, apps, and accounts. Every setting is rated by real-world impact.',
    primaryCta: 'Start with the basics',
    secondaryCta: 'Browse all guides'
  },
  blurb: {
    newGuide: 'New guide',
    updated: (date) => `Updated ${date}`
  },
  tldr: {
    heading: 'TL;DR',
    actions: [
      {
        text: 'Switch to a privacy-focused browser and search engine',
        href: '/guides/browsers'
      },
      {
        text: 'Use a password manager with a unique password for every account',
        href: '/guides/passwords-mfa'
      },
      {
        text: 'Enable MFA on everything, especially for important accounts',
        href: '/guides/passwords-mfa'
      },
      {
        text: 'Audit and restrict app permissions on your phone',
        href: '/guides/iphone'
      },
      {
        text: 'Remove your data from data broker databases',
        href: '/guides/data-brokers'
      },
      {
        text: 'Reject non-essential cookies on websites you visit',
        href: '/guides/browsers'
      }
    ]
  },
  featured: {
    heading: 'Featured Guides',
    seeAll: 'See all guides →',
    itemsCovered: (count) => `${count} items covered`,
    assessment: {
      title: 'Not sure where to start?',
      body: 'Take the 5-question risk assessment to determine your risk profile',
      cta: 'Start →'
    }
  },
  whoFor: {
    heading: 'Who this is for',
    intro: "Privacy isn't one-size-fits-all. Your situation will determine what to prioritize.",
    profiles: [
      {
        label: 'Journalists & activists',
        description:
          'You work with sensitive sources or organize communities. Your digital footprint can expose not just you, but the people around you.',
        detail:
          'Start with Signal, email privacy, and the travel guide if you cross borders. The risk profile assessment will help you prioritize.'
      },
      {
        label: 'Survivors & people at risk',
        description:
          'You need to put distance between yourself and someone who may be monitoring your location, accounts, or communications.',
        detail:
          'Start with your phone guide and social media settings. Consider booking a one-on-one session as some situations need a tailored approach.'
      },
      {
        label: 'Professionals',
        description:
          'You handle privileged information, like client files, medical records, legal documents, and need to protect it without a dedicated IT team.',
        detail:
          'Password management and email encryption are the highest priority. The computers guide covers full-disk encryption for your devices.'
      },
      {
        label: 'Everyone else',
        description:
          "You're not a specific target, but you'd rather not have your location, browsing habits, and private messages feeding an advertising profile.",
        detail:
          "The Critical-rated settings in each guide are enough to make a difference. Start with your phone as it's the most personal device you own."
      }
    ]
  }
}
