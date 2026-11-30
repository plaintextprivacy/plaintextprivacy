import type { ProfileQuestion, ProfileLevel, RiskProfile } from '@/lib/riskProfile'

export const QUESTIONS_ES: ProfileQuestion[] = [
  {
    id: 'assets',
    dimension: 'Qué proteger',
    text: '¿Qué tipo de información te preocupa más proteger?',
    options: [
      {
        id: 'casual',
        label: 'Datos personales generales',
        score: 0,
        detail:
          'Quieres menos rastreo corporativo: historial de navegación, hábitos de compra, ubicación'
      },
      {
        id: 'identity',
        label: 'Identidad e información financiera',
        score: 1,
        detail:
          'Te preocupa el fraude y el robo de identidad: información bancaria, identificación oficial, credenciales'
      },
      {
        id: 'communications',
        label: 'Comunicaciones y relaciones privadas',
        score: 2,
        detail:
          'Necesitas que tus conversaciones sean confidenciales: mensajes, llamadas, contactos'
      },
      {
        id: 'professional',
        label: 'Información profesional o de clientes sensible',
        score: 2,
        detail:
          'Archivos legales, historiales médicos, identidades de fuentes, datos confidenciales'
      },
      {
        id: 'safety',
        label: 'Mi seguridad física o ubicación',
        score: 4,
        detail:
          'Necesitas mantener alejada de una persona específica tu ubicación actual o hacia dónde te diriges'
      }
    ]
  },
  {
    id: 'adversary',
    dimension: 'De quién protegerte',
    text: '¿Quién te preocupa más que intente acceder a tu información?',
    options: [
      {
        id: 'corporations',
        label: 'Anunciantes y corredores de datos',
        score: 0,
        detail: 'Empresas que crean perfiles sobre ti y venden tus datos'
      },
      {
        id: 'criminals',
        label: 'Hackers o ladrones de identidad',
        score: 1,
        detail: 'Atacantes oportunistas que buscan credenciales o cuentas financieras'
      },
      {
        id: 'institutions',
        label: 'Empleadores, instituciones o litigios civiles',
        score: 2,
        detail: 'Monitoreo laboral, procesos legales o acceso institucional a tus registros'
      },
      {
        id: 'government',
        label: 'Gobierno o fuerzas del orden',
        score: 3,
        detail:
          'Vigilancia, órdenes judiciales o revisiones fronterizas por parte de actores estatales'
      },
      {
        id: 'individual',
        label: 'Una persona específica que conozco',
        score: 4,
        detail: 'Una pareja abusiva, un acosador, o alguien con acceso personal a tu vida'
      }
    ]
  },
  {
    id: 'likelihood',
    dimension: 'Qué tan probable es la amenaza',
    text: '¿Qué tan probable es que alguien te tenga como objetivo específico?',
    options: [
      {
        id: 'unlikely',
        label: 'Poco probable. No soy un objetivo específico',
        score: 0,
        detail: 'Te preocupa la recopilación masiva de datos, no los ataques dirigidos'
      },
      {
        id: 'possible',
        label: 'Posible. Mi rol o visibilidad genera cierto riesgo',
        score: 1,
        detail:
          'Tu trabajo, perfil público o actividades podrían convertirte en un objetivo oportunista'
      },
      {
        id: 'likely',
        label: 'Probable. Trabajo en un campo de alto riesgo',
        score: 2,
        detail: 'Eres periodista, activista, abogado, o manejas trabajo sensible con regularidad'
      },
      {
        id: 'active',
        label: 'Puede que ya esté sucediendo',
        score: 4,
        detail:
          'Tienes razones para creer que alguien está intentando o ya accedió a tus cuentas o tu ubicación'
      }
    ]
  },
  {
    id: 'consequences',
    dimension: 'Consecuencias si fallas',
    text: '¿Qué pasaría si tu información privada quedara expuesta o fuera accedida?',
    options: [
      {
        id: 'annoying',
        label: 'Molesto pero manejable',
        score: 0,
        detail: 'Más anuncios dirigidos, spam, una molestia menor'
      },
      {
        id: 'serious',
        label: 'Daño financiero o de reputación grave',
        score: 1,
        detail: 'Robo de identidad, pérdida de empleo, vergüenza pública: importante pero superable'
      },
      {
        id: 'professional_harm',
        label: 'Daño a otras personas que confían en mí',
        score: 2,
        detail: 'Clientes, fuentes o colegas podrían sufrir consecuencias por tu exposición'
      },
      {
        id: 'legal',
        label: 'Riesgo legal o sanciones profesionales',
        score: 3,
        detail:
          'Proceso judicial, pérdida de licencia, medidas disciplinarias o divulgación forzada'
      },
      {
        id: 'physical',
        label: 'Peligro físico para mí u otras personas',
        score: 4,
        detail:
          'La exposición podría poner en riesgo físico directo a ti o a personas que te importan'
      }
    ]
  },
  {
    id: 'friction',
    dimension: 'Disposición a actuar',
    text: '¿Cuánta incomodidad estás dispuesto a aceptar para proteger tu privacidad?',
    options: [
      {
        id: 'minimal',
        label: 'Lo menos posible',
        score: 0,
        detail: 'Quieres protección significativa sin cambiar mucho tus hábitos'
      },
      {
        id: 'moderate',
        label: 'Algo, si claramente vale la pena',
        score: 0,
        detail: 'Cambiarás herramientas y ajustes cuando entiendas por qué importa'
      },
      {
        id: 'significant',
        label: 'Bastante. Esto me importa',
        score: 0,
        detail:
          'Estás dispuesto a aprender nuevas herramientas y crear nuevos hábitos si es necesario'
      },
      {
        id: 'whatever_it_takes',
        label: 'Lo que sea necesario',
        score: 1,
        detail: 'Protegerte es una prioridad y la incomodidad es aceptable'
      }
    ]
  }
]

export const PROFILES_ES: Record<ProfileLevel, RiskProfile> = {
  standard: {
    level: 'standard',
    label: 'Estándar',
    summary:
      'Tus principales preocupaciones son reducir la recopilación de datos corporativos y protegerte de amenazas oportunistas. Enfócate primero en los ajustes calificados como Críticos; cubren los cambios de mayor impacto para la mayoría de las personas y toman menos de dos horas en completarse.',
    priorityLevels: ['critical'],
    startWith: ['passwords-mfa', 'iphone', 'android', 'browsers'],
    color: 'var(--color-risk-low)'
  },
  elevated: {
    level: 'elevated',
    label: 'Elevado',
    summary:
      'Tu situación implica un riesgo considerable. Completa todos los ajustes calificados como Críticos y Altos. La protección más amplia vale la pena el tiempo adicional.',
    priorityLevels: ['critical', 'high'],
    startWith: ['passwords-mfa', 'iphone', 'android', 'signal', 'browsers', 'email-privacy'],
    color: 'var(--color-risk-high)'
  },
  'high-risk': {
    level: 'high-risk',
    label: 'Alto riesgo',
    summary:
      'Tu modelo de amenazas involucra adversarios dirigidos, consecuencias graves o un riesgo personal inmediato. Completa todos los ajustes en todas las guías, comenzando con las guías prioritarias a continuación. No omitas los ajustes calificados como Medios o Bajos.',
    priorityLevels: ['critical', 'high', 'medium', 'low'],
    startWith: [
      'signal',
      'passwords-mfa',
      'iphone',
      'android',
      'browsers',
      'email-privacy',
      'social-media',
      'travel'
    ],
    color: 'var(--color-risk-critical)'
  }
}
