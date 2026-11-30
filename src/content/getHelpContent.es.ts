import type { GetHelpContent } from './getHelpContent'

export const getHelpContentEs: GetHelpContent = {
  pageHeader: {
    eyebrow: 'Obtener ayuda',
    title: 'Ayuda personalizada para tu privacidad',
    description:
        'Hay muchos motivos para querer mejorar tu privacidad y tu seguridad. Tal vez eres periodista y proteges a tus fuentes, organizas un grupo y quieres mantenerlo a salvo, participas en protestas políticas, o te dedicas al cuidado del hogar y ya no soportas la vigilancia estatal. Sea cual sea tu motivo, mereces tener control sobre tus datos y sobre quién puede acceder a ellos.'
  },
  languageNote:
      'Por ahora, todas las sesiones individuales (consultas, auditorías, modelado de amenazas y capacitaciones) se ofrecen solo en inglés.',
  offer: {
    title: 'Lo que ofrecemos',
    services: [
      {
        key: 'consultation',
        title: 'Consulta individual',
        description:
            'Una sesión enfocada para entender tu situación específica y definir qué cambios marcarán una diferencia para ti. Conversaremos sobre tus preocupaciones, necesidades y dispositivos.'
      },
      {
        key: 'deviceAudit',
        title: 'Auditoría de dispositivos',
        description:
            'Revisamos contigo tu teléfono, tu computadora portátil u otros dispositivos para comprobar los permisos de las apps, los ajustes de las cuentas y el software, e identificar posibles vulnerabilidades.'
      },
      {
        key: 'riskAssessment',
        title: 'Evaluación de riesgo',
        description:
            'Un análisis estructurado de qué quieres proteger, quién podría querer acceder a ello y qué tan probables son las distintas amenazas en tu situación específica. Es la base para tomar buenas decisiones en lugar de seguir consejos genéricos.'
      },
      {
        key: 'threatModeling',
        title: 'Modelado de amenazas',
        description:
            'Un proceso más profundo para quienes tienen necesidades de mayor riesgo. Identificaremos a tus adversarios específicos y sus capacidades, y elaboraremos un plan práctico adaptado a ti. Es habitual en periodistas, activistas, profesionales del derecho y personas que organizan.'
      },
      {
        key: 'training',
        title: 'Sesiones de capacitación',
        description:
            'Sesiones estructuradas para personas o grupos sobre las prácticas de privacidad y seguridad que más importan. Pensadas para ser prácticas y aplicables de inmediato. Disponibles a distancia.'
      }
    ]
  },
  howItWorks: {
    title: 'Cómo funciona',
    steps: [
      {
        step: '01',
        label: 'ESCRÍBENOS',
        detail:
            'Envía un correo breve describiendo tu situación y lo que esperas obtener de una sesión. No hace falta dar muchos detalles: unas pocas frases bastan.'
      },
      {
        step: '02',
        label: 'HABLAMOS',
        detail:
            'Tendremos una breve conversación introductoria para asegurarnos de que somos una buena opción y aclarar lo que necesitas antes de comprometerte a nada.'
      },
      {
        step: '03',
        label: 'EMPEZAMOS',
        detail:
            'Las sesiones son a distancia por videollamada o en persona. La duración y el formato dependen de lo que necesites.'
      }
    ]
  },
  pricing: {
    title: 'Precios',
    intro: {
      before: 'Las sesiones funcionan con una ',
      emphasis: 'escala variable',
      after:
          '. Fijamos un rango sugerido según tu solicitud y tú pagas lo que puedas. Si el dinero es una barrera, avísanos y encontraremos una solución juntos.'
    },
    ranges: [
      { label: 'Consulta', range: '$75 – $200 / sesión' },
      { label: 'Auditoría de dispositivos', range: '$100 – $200 / sesión' },
      { label: 'Modelado de amenazas', range: '$200 – $350 / sesión' },
      { label: 'Capacitación (grupal)', range: '$250 – $450 / sesión' }
    ],
    note: 'Estos son solo rangos sugeridos. Escríbenos y hablaremos de lo que te funcione.'
  },
  background: {
    title: 'Trayectoria',
    credentials: [
      'Licenciatura en Ciencias de la Computación (B.S.)',
      'CompTIA Security+',
      'CompTIA CySA+',
      '6 años en ingeniería, ciberseguridad y TI'
    ],
    body: 'Creé este sitio porque veía a mucha gente abrumada por consejos de privacidad que eran demasiado genéricos o demasiado técnicos para ponerlos en práctica. He dedicado cientos de horas a investigar todos estos temas para desarrollar guías y materiales de capacitación accesibles.'
  },
  cta: {
    heading: '¿Todo listo para empezar?',
    body: 'Envía un correo breve describiendo tu situación y lo que buscas.',
    responseTime: 'Normalmente respondo en 1 a 2 días hábiles.'
  }
}