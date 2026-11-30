import type { SeoContent } from './seoContent'

export const seoContentEs: SeoContent = {
  siteName: 'Plaintext Privacy',
  pages: {
    '/': {
      title: 'Guías de privacidad y seguridad digital',
      description:
          'Guías simples y completas para configurar los ajustes de privacidad y seguridad de tus dispositivos, apps y cuentas. Cada ajuste está calificado según su impacto en el mundo real.'
    },
    '/guides': {
      title: 'Todas las guías de privacidad y seguridad digital',
      description:
          'Guías detalladas, paso a paso, para recuperar el control de tu vida digital, con una calificación de riesgo para cada ajuste.'
    },
    '/resources': {
      title: 'Recursos de privacidad confiables',
      description:
          'Organizaciones, herramientas y guías para quienes quieren profundizar en el mundo de la privacidad y la seguridad.'
    },
    '/risk-profile': {
      title: 'Evaluación de tu perfil de riesgo de privacidad',
      description:
          'Responde cinco preguntas para conocer tu perfil de riesgo de privacidad y por qué guías empezar.'
    },
    '/help': {
      title: 'Ayuda personalizada para tu privacidad',
      description:
          'Consultas individuales, auditorías de dispositivos, modelado de amenazas y capacitación para mejorar tu privacidad y tu seguridad.'
    },
    '/about': {
      title: 'Acerca de',
      description:
          'Conoce quién está detrás de Plaintext Privacy y cómo abordamos la orientación sobre privacidad.'
    },
    '/privacy': {
      title: 'Política de privacidad',
      description: 'La política de privacidad de Plaintext Privacy.'
    }
  },
  guideTitle: (title) => `Guía de privacidad y seguridad: ${title}`
}