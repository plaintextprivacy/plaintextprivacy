import type { RiskLevel } from '@/types/guide'

export interface UiStrings {
  layout: {
    skipToContent: string
  }
  nav: {
    guides: string
    riskProfile: string
    getHelp: string
    resources: string
    about: string
    tools: string
    main: string
    homeAria: string
    openMenu: string
    closeMenu: string
  }
  search: {
    ariaLabel: string
    placeholder: string
    clear: string
    results: string
    browseAll: string
    noResults: (query: string) => string
    tryDifferent: string
  }
  footer: {
    navigation: string
    home: string
    allGuides: string
    riskAssessment: string
    about: string
    tools: string
    topGuides: string
    externalResources: string
    tagline: string
    disclaimer: string
    privacyPolicy: string
  }
  sidebar: {
    onThisGuide: string
    relatedGuides: string
    goToSection: (label: string) => string
  }
  risk: Record<RiskLevel, string>
  index: {
    eyebrow: string
    title: string
    description: string
    allFilter: string
    stats: {
      published: string
      inProgress: string
      critical: string
      toComplete: string
    }
    publishedOf: (published: number, total: number) => string
    status: { published: string; comingSoon: string }
    emptyTitle: (query: string) => string
    emptyHint: string
  }
  checklistItem: {
    expandHint: string
    markComplete: (name: string) => string
    whyImportant: string
    steps: string
  }
  guide: {
    allGuides: string
    downloadPdf: string
    itemCount: (count: number) => string
    updated: (date: string) => string
    important: string
    // keyed by the category id used in the guide json
    // ids with no entry fall back to the capitalized id
    categoryNames: Partial<Record<string, string>>
  }
}

export const uiEn: UiStrings = {
  layout: {
    skipToContent: 'Skip to main content'
  },
  nav: {
    guides: 'Guides',
    riskProfile: 'Risk Profile',
    getHelp: 'Get Help',
    resources: 'Resources',
    about: 'About',
    tools: 'Tools',
    main: 'Main navigation',
    homeAria: 'Plaintext Privacy — home',
    openMenu: 'Open menu',
    closeMenu: 'Close menu'
  },
  search: {
    ariaLabel: 'Search guides',
    placeholder: 'Search guides...',
    clear: 'Clear search',
    results: 'Search results',
    browseAll: 'Browse all guides →',
    noResults: (query) => `No guides found for “${query}”`,
    tryDifferent: 'Try a different keyword'
  },
  footer: {
    navigation: 'Navigation',
    home: 'Home',
    allGuides: 'All guides',
    riskAssessment: 'Risk assessment',
    about: 'About',
    tools: 'Privacy tools',
    topGuides: 'Top guides',
    externalResources: 'External resources',
    tagline: '/ take back control of your privacy',
    disclaimer:
      "We provide information and resources, not legal advice. Be sure to research any privacy or security measures you implement. Don't just take an internet stranger's word for it!",
    privacyPolicy: 'Privacy policy'
  },
  sidebar: {
    onThisGuide: 'On this guide',
    relatedGuides: 'Related guides',
    goToSection: (label) => `Go to section: ${label}`
  },
  risk: { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' },
  index: {
    eyebrow: 'All guides',
    title: 'Digital privacy & security guides',
    description:
      "In-depth guides for taking back control of your digital life. Every guide includes step-by-step instructions and a risk rating for each setting. It's not necessary to complete every single guide or action item to get some benefit.",
    allFilter: 'All guides',
    stats: {
      published: 'Guides published',
      inProgress: 'In progress',
      critical: 'Critical priority guides',
      toComplete: 'To complete all published'
    },
    publishedOf: (published, total) => `${published} of ${total} published`,
    status: { published: 'Published', comingSoon: 'Coming soon' },
    emptyTitle: (query) => `No guides found for “${query}”`,
    emptyHint: 'Try a different search term or browse by category using the filters above'
  },
  checklistItem: {
    expandHint: 'Tap to expand steps',
    markComplete: (name) => `Mark '${name}' as complete`,
    whyImportant: "Why it's important",
    steps: 'Steps'
  },
  guide: {
    allGuides: '← All guides',
    downloadPdf: 'Download as PDF',
    itemCount: (count) => `${count} ${count === 1 ? 'item' : 'items'}`,
    updated: (date) => `Updated: ${date}`,
    important: 'Important',
    categoryNames: {}
  }
}
