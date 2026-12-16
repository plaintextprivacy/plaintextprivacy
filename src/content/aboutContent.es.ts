import type { AboutContent } from './aboutContent'

export const aboutContentEs: AboutContent = {
  pageHeader: {
    eyebrow: 'Acerca de',
    title: 'Acerca de Plaintext Privacy',
    description:
      'Un proyecto independiente que nace de la convicción de que toda persona debería tener derecho a controlar su información personal. Mereces decidir quién accede a tus datos, cuándo se los entregas, cómo se usan y por cuánto tiempo. Estas guías se centran en la privacidad de los datos, pero con frecuencia se adentran en la ciberseguridad. Aunque seguridad y privacidad no son lo mismo, una buena higiene digital ayuda mucho a proteger tu privacidad personal.'
  },
  why: {
    title: 'Por qué estamos aquí',
    paragraphs: [
      'Plaintext Privacy existe porque la privacidad digital no debería requerir un título en ciencias de la computación. La información está ahí, pero la mayor parte está escrita para un público que ya sabe lo que hace.',
      'Plaintext Privacy combina interés personal, experiencia profesional y una comprensión de lo que está en juego con la vigilancia masiva. Las empresas lucran con tus datos, los gobiernos se los compran y, después, actores malintencionados se hacen con ellos para explotarlos todavía más. Las personas más perjudicadas suelen ser las que tienen menos recursos para protegerse.',
      'Es imposible que todas las personas alcancen el 100 % de privacidad en un mundo tan conectado digitalmente. Los pasos de estas guías están pensados para reducir la exposición de tus datos, pero no son perfectos. No necesitas hacer todo lo que aparece aquí, ni hacerlo a la perfección. Luchar por tu derecho a la privacidad de los datos, aunque sea de la forma más pequeña, vale la pena.'
    ]
  },
  approach: {
    title: 'Nuestro enfoque',
    cards: [
      {
        key: 'audience',
        title: 'Centrado en la audiencia',
        body: 'Cada guía está escrita pensando en un público no técnico. Explicamos qué hacer y por qué, para que puedas tomar decisiones informadas.'
      },
      {
        key: 'risk',
        title: 'Clasificado según el riesgo',
        body: 'Cada ajuste se califica según su impacto en el mundo real, para ayudarte a priorizar qué atender primero.'
      },
      {
        key: 'meets',
        title: 'Te acompaña donde estás',
        body: 'Empieza por donde te resulte cómodo y avanza desde ahí. Incluso completar una o dos recomendaciones puede marcar una gran diferencia en la protección de la privacidad de tus datos.'
      },
      {
        key: 'limitations',
        title: 'Claro sobre sus límites',
        body: 'La privacidad y la seguridad suelen implicar renunciar a cierta comodidad, lo que dificulta mantenerlas en la práctica. Elegir la comodidad cuando la necesites hará que las acciones que tomes perduren a largo plazo.'
      }
    ]
  },
  whoBehind: {
    title: 'Quién está detrás',
    paragraphs: [
      'Plaintext Privacy es un proyecto de pasión que nace de cientos de horas de investigación y experiencia en la industria. Lo mantiene una sola persona en su tiempo libre.',
      'Quien lo escribe prefiere mantenerse (casi) en el anonimato.'
    ],
    resources: {
      before:
        'Toda la investigación proviene de documentación primaria, noticias y publicaciones de blogs, muchas de las cuales aparecen en nuestra ',
      linkText: 'página de Recursos',
      after: '.'
    }
  },
  contribute: {
    title: 'Cómo contribuir',
    intro: {
      before:
        'Como este sitio lo mantiene una sola persona, de vez en cuando habrá contenido desactualizado, incompleto o incorrecto. Si notaste algo que debería corregirse, escríbenos por correo o envía un pull request en nuestro ',
      linkText: 'Github',
      after: '.'
    },
    items: [
      {
        title: 'Contenido desactualizado',
        description:
          'Los ajustes de privacidad y las interfaces de las apps cambian con frecuencia. Si una instrucción paso a paso ya no coincide con lo que ves en tu dispositivo, avísanos.'
      },
      {
        title: 'Guías o ajustes que faltan',
        description:
          'Si hay un dispositivo, una app o un tema de privacidad que crees que debería cubrirse y no está, tus comentarios ayudan a decidir qué se crea a continuación.'
      },
      {
        title: 'Correcciones de datos',
        description:
          'Informa cualquier error mediante un pull request en Github o escribiéndonos por correo.'
      },
      {
        title: 'Recursos nuevos',
        description:
          '¿Conoces una organización, herramienta o guía que debería estar en la página de Recursos? Ponte en contacto y cuéntanos por qué debería incluirse.'
      }
    ],
    github: {
      title: 'Contribuye a través de GitHub',
      body: 'El contenido de este sitio está en archivos JSON fáciles de editar. No necesitas saber programar para corregir una errata o actualizar la ruta de un ajuste. Los pull requests y los issues son bienvenidos.'
    }
  },
  disclaimer: {
    title: 'Aviso legal',
    paragraphs: [
      'La información de este sitio se ofrece únicamente con fines educativos y no constituye asesoría legal, de seguridad ni profesional. Lo que es adecuado para la situación personal de una persona puede no serlo para la de otra.',
      'No tenemos ninguna relación financiera con los productos, servicios u organizaciones mencionados en este sitio. Las recomendaciones se basan únicamente en investigación independiente e información disponible públicamente.',
      'Asegúrate de investigar cualquier medida de privacidad que implementes. ¡No te fíes solo de la palabra de un desconocido en internet!'
    ]
  }
}
