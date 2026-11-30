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
