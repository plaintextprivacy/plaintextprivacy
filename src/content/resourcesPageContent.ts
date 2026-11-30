export interface ResourcesPageContent {
  eyebrow: string
  title: string
  description: (total: number) => string
  disclaimer: string
}

export const resourcesPageContentEn: ResourcesPageContent = {
  eyebrow: 'Resources',
  title: 'Trusted privacy resources',
  description: (total) =>
    `${total} organizations, tools, and guides for those who are interested in diving even deeper into the privacy and security world.`,
  disclaimer:
    'We have no financial relationship with any resource listed here. Inclusion is based solely on quality, reliability, and demonstrated commitment to user privacy. Always research any tool before adopting it - including the ones we recommend.'
}
