import type { PrivacyContent } from './privacyContent'

export const privacyContentEs: PrivacyContent = {
  pageHeader: {
    eyebrow: 'Política de privacidad',
    title: 'Nuestra política de privacidad',
    description:
      'Creamos este sitio para ayudarle a mejorar la privacidad de sus datos. Por esto mismo, seríamos muy hipócritas si recopiláramos los suyos.'
  },
  lastUpdatedLabel: 'Última actualización:',
  lastUpdated: 'mayo de 2026',
  tldr: {
    label: 'En resumen',
    body: 'No recopilamos nada sobre usted. Sin analítica, sin cookies, sin rastreo, sin cuentas y sin servidores que almacenen sus datos. Lo único que se guarda es el progreso de sus listas de verificación y de la encuesta, que se almacena localmente en su navegador y nunca se envía a ningún lugar.'
  },
  collect: {
    title: 'Qué recopilamos',
    body: 'Nada. No recopilamos, ni almacenamos, ni transmitimos información suya.'
  },
  cookies: {
    title: 'Cookies',
    body: 'No usamos cookies para rastrearlo ni para guardar preferencias. No trabajamos con anunciantes.'
  },
  storage: {
    title: 'localStorage: progreso de las listas de verificación y evaluación de riesgo',
    paragraphs: [
      'Esto es lo único que guarda este sitio. Cuando marca elementos en una guía, su progreso se guarda en el localStorage de su navegador para que siga ahí cuando regrese. Si completa la evaluación de riesgo, sus respuestas y sus resultados también se guardan localmente. Toda esta información nunca sale de su navegador.',
      'El localStorage es distinto a las cookies. Es una pequeña cantidad de datos que su navegador guarda en su dispositivo, a la que solo puede acceder este sitio y únicamente dentro de su navegador. Imagine que localStorage es como una libretita que su navegador guarda para usted de forma local.'
    ],
    storedLabel: 'Qué se guarda:',
    stored: [
      'Una lista de los elementos de la lista de verificación que marcó como completados, por guía',
      'Las claves empiezan con pg_progress_ seguido del nombre de la guía',
      'Ejemplo: pg_progress_iphone guarda su progreso en la guía de iPhone',
      'Nunca se incluye información personal'
    ]
  },
  clear: {
    title: 'Cómo borrar los datos de su progreso',
    body: 'Debido a que su progreso se guarda localmente en su navegador, puede borrarlo en cualquier momento con las herramientas integradas en su navegador, eliminando su caché y sus cookies.',
    browsers: [
      {
        browser: 'Chrome / Brave',
        steps:
          'Configuración → Privacidad y seguridad → Borrar datos de navegación → Datos de sitios'
      },
      {
        browser: 'Firefox',
        steps: 'Configuración → Privacidad y seguridad → Datos de sitios y cookies → Borrar datos'
      },
      {
        browser: 'Safari (Mac)',
        steps: 'Configuración → Privacidad → Gestionar datos de sitios web → Borrar o eliminar todo'
      },
      {
        browser: 'Safari (iPhone)',
        steps:
          'Ajustes de iPhone → Apps → Safari → Avanzado → Datos de sitios web → Borrar o eliminar todo'
      }
    ]
  },
  thirdParty: {
    title: 'Servicios de terceros',
    hostingBeforeLink:
      'Este sitio está alojado en Cloudflare Pages. Es posible que Cloudflare procese su dirección IP y la información de su navegador como parte del servicio del sitio y de la protección contra abusos. Esto es habitual en cualquier proveedor de alojamiento web y está fuera de nuestro control. Puede leer la política de privacidad de Cloudflare en ',
    hostingAfterLink: '.',
    hostingBody:
      'Aparte del alojamiento, este sitio no carga scripts, fuentes, analítica ni otros recursos externos de ningún tercero. Todo se sirve desde el mismo dominio de Cloudflare Pages. No hay llamadas a Google, Meta ni a ninguna red publicitaria.'
  },
  externalLinks: {
    title: 'Enlaces externos',
    body: 'Este sitio le lleva a recursos externos, entre ellos la EFF y Privacy Guides. Cuando hace clic en un enlace externo, sale de este sitio y se aplican las prácticas de privacidad del sitio de destino. Le recomendamos que siempre revise las políticas de privacidad de cualquier sitio antes de compartir información personal en este.'
  },
  changes: {
    title: 'Cambios en esta política',
    body: 'Si esta política cambiara de manera significativa (por ejemplo, si hubiera un cambio de alojamiento y esto causara un nuevo procesamiento de datos), la fecha de la última actualización al inicio de esta página lo reflejará. Nunca incorporaremos publicidad, analítica ni sistemas de cuentas sin indicarlo claramente.'
  }
}
