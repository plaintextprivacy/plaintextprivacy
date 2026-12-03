import type { UiStrings } from './ui'

export const uiEs: UiStrings = {
  layout: {
    skipToContent: 'Saltar al contenido principal'
  },
  nav: {
    guides: 'Guías',
    riskProfile: 'Perfil de riesgo',
    getHelp: 'Obtener ayuda',
    resources: 'Recursos',
    about: 'Acerca de',
    tools: 'Herramientas',
    main: 'Navegación principal',
    homeAria: 'Plaintext Privacy — inicio',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú'
  },
  search: {
    ariaLabel: 'Buscar guías',
    placeholder: 'Buscar guías...',
    clear: 'Borrar búsqueda',
    results: 'Resultados de búsqueda',
    browseAll: 'Ver todas las guías →',
    noResults: (query) => `No se encontraron guías para “${query}”`,
    tryDifferent: 'Prueba con otra palabra clave'
  },
  footer: {
    navigation: 'Navegación',
    home: 'Inicio',
    allGuides: 'Todas las guías',
    riskAssessment: 'Evaluación de riesgo',
    about: 'Acerca de',
    tools: 'Herramientas de privacidad (en inglés)',
    topGuides: 'Guías destacadas',
    externalResources: 'Recursos externos',
    tagline: '/ recupera el control de tu privacidad',
    disclaimer:
      'Ofrecemos información y recursos, no asesoría legal. Asegúrate de investigar cualquier medida de privacidad o seguridad que implementes. ¡No te fíes solo de la palabra de un desconocido en internet!',
    privacyPolicy: 'Política de privacidad'
  },
  sidebar: {
    onThisGuide: 'En esta guía',
    relatedGuides: 'Guías relacionadas',
    goToSection: (label) => `Ir a la sección: ${label}`
  },
  risk: { critical: 'Crítico', high: 'Alto', medium: 'Medio', low: 'Bajo' },
  index: {
    eyebrow: 'Todas las guías',
    title: 'Guías de privacidad y seguridad digital',
    description:
      'Guías detalladas para recuperar el control de tu vida digital. Cada guía incluye instrucciones paso a paso y una calificación de riesgo para cada ajuste. No es necesario completar todas las guías ni todas las acciones para obtener algún beneficio.',
    allFilter: 'Todas las guías',
    stats: {
      published: 'Guías publicadas',
      inProgress: 'En progreso',
      critical: 'Guías de prioridad crítica',
      toComplete: 'Para completar todas las publicadas'
    },
    publishedOf: (published, total) => `${published} de ${total} publicadas`,
    status: { published: 'Publicada', comingSoon: 'Próximamente' },
    emptyTitle: (query) => `No se encontraron guías para “${query}”`,
    emptyHint:
      'Prueba con otro término de búsqueda o explora por categoría con los filtros de arriba'
  },
  checklistItem: {
    expandHint: 'Toca para ver los pasos',
    markComplete: (name) => `Marcar “${name}” como completado`,
    whyImportant: 'Por qué es importante',
    steps: 'Pasos'
  },
  guide: {
    allGuides: '← Todas las guías',
    downloadPdf: 'Descargar como PDF',
    itemCount: (count) => `${count} ${count === 1 ? 'elemento' : 'elementos'}`,
    updated: (date) => `Actualizado: ${date}`,
    important: 'Importante',
    categoryNames: {
      phones: 'Teléfonos',
      computers: 'Computadoras',
      browsing: 'Navegación web',
      'digital footprint': 'Huella digital',
      advanced: 'Avanzado'
    }
  }
}
