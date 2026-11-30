import type { HomeContent } from './homeContent'

export const homeContentEs: HomeContent = {
  hero: {
    badge: 'Tu guía de privacidad digital',
    titleBefore: 'Recupera el control de tu',
    titleHighlight: 'privacidad digital',
    description:
        'Guías simples y completas para configurar los ajustes de privacidad y seguridad de tus dispositivos, apps y cuentas. Cada ajuste está calificado según su impacto en el mundo real.',
    primaryCta: 'Empieza por lo básico',
    secondaryCta: 'Ver todas las guías'
  },
  blurb: {
    newGuide: 'Guía nueva',
    updated: (date) => `Actualizada en ${date}`
  },
  tldr: {
    heading: 'En resumen',
    actions: [
      {
        text: 'Cambia a un navegador y un motor de búsqueda enfocados en la privacidad',
        href: '/guides/browsers'
      },
      {
        text: 'Usa un administrador de contraseñas con una contraseña única para cada cuenta',
        href: '/guides/passwords-mfa'
      },
      {
        text: 'Activa la MFA en todo, sobre todo en tus cuentas importantes',
        href: '/guides/passwords-mfa'
      },
      {
        text: 'Revisa y restringe los permisos de las apps en tu teléfono',
        href: '/guides/iphone'
      },
      {
        text: 'Elimina tus datos de las bases de datos de los intermediarios de datos',
        href: '/guides/data-brokers'
      },
      {
        text: 'Rechaza las cookies no esenciales en los sitios web que visites',
        href: '/guides/browsers'
      }
    ]
  },
  featured: {
    heading: 'Guías destacadas',
    seeAll: 'Ver todas las guías →',
    itemsCovered: (count) =>
        `${count} ${count === 1 ? 'elemento cubierto' : 'elementos cubiertos'}`,
    assessment: {
      title: '¿No sabes por dónde empezar?',
      body: 'Haz la evaluación de riesgo de 5 preguntas para conocer tu perfil de riesgo',
      cta: 'Empezar →'
    }
  },
  whoFor: {
    heading: 'Para quién es esto',
    intro: 'La privacidad no es igual para todos. Tu situación determina qué priorizar.',
    profiles: [
      {
        label: 'Periodistas y activistas',
        description:
            'Trabajas con fuentes sensibles u organizas comunidades. Tu huella digital puede exponerte no solo a ti, sino también a las personas que te rodean.',
        detail:
            'Empieza con Signal, la privacidad del correo y la guía de viajes si cruzas fronteras. La evaluación del perfil de riesgo te ayudará a priorizar.'
      },
      {
        label: 'Sobrevivientes y personas en riesgo',
        description:
            'Necesitas poner distancia entre tú y alguien que podría estar vigilando tu ubicación, tus cuentas o tus comunicaciones.',
        detail:
            'Empieza con la guía de tu teléfono y los ajustes de redes sociales. Considera reservar una sesión individual, ya que algunas situaciones requieren un enfoque a la medida. Por ahora, las sesiones se ofrecen solo en inglés.'
      },
      {
        label: 'Profesionales',
        description:
            'Manejas información confidencial, como expedientes de clientes, historiales médicos o documentos legales, y necesitas protegerla sin un equipo de TI dedicado.',
        detail:
            'La gestión de contraseñas y el cifrado del correo son la máxima prioridad. La guía de computadoras cubre el cifrado de disco completo de tus dispositivos.'
      },
      {
        label: 'Todos los demás',
        description:
            'No eres un objetivo específico, pero preferirías que tu ubicación, tus hábitos de navegación y tus mensajes privados no alimenten un perfil publicitario.',
        detail:
            'Los ajustes marcados como críticos en cada guía bastan para marcar la diferencia. Empieza por tu teléfono, que es el dispositivo más personal que tienes.'
      }
    ]
  }
}