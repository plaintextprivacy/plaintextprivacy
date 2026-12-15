export interface SeoPage {
  title: string
  description: string
}

export interface SeoContent {
  siteName: string
  // keyed by the english route
  pages: Record<string, SeoPage>
  guideTitle: (title: string) => string
}

export const seoContentEn: SeoContent = {
  siteName: 'Plaintext Privacy',
  pages: {
    '/': {
      title: 'Digital privacy & security guides',
      description:
        'Simple and comprehensive guides to help you configure privacy and security settings for your devices, apps, and accounts. Every setting is rated by real-world impact.'
    },
    '/guides': {
      title: 'All digital privacy & security guides',
      description:
        'In-depth, step-by-step guides for taking back control of your digital life, with a risk rating for every setting.'
    },
    '/resources': {
      title: 'Trusted privacy resources',
      description:
        'Organizations, tools, and guides for people who want to dive deeper into the privacy and security world.'
    },
    '/risk-profile': {
      title: 'Privacy risk profile assessment',
      description:
        'Answer five questions to find your privacy risk profile and which guides to start with.'
    },
    '/help': {
      title: 'Personal privacy help',
      description:
        'One-on-one consultations, device audits, threat modeling, and training to improve your privacy and security.'
    },
    '/about': {
      title: 'About',
      description: 'Learn who is behind Plaintext Privacy and how we approach privacy guidance.'
    },
    '/blog': {
      title: 'Blog: notes on digital privacy',
      description:
        'Essays and notes on digital privacy and security: what to change, what to ignore, and why.'
    },
    '/privacy': {
      title: 'Privacy policy',
      description: 'The Plaintext Privacy privacy policy.'
    }
  },
  guideTitle: (title) => `${title} privacy & security guide`
}
