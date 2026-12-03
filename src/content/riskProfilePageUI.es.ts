import type { RiskProfilePageContent } from './riskProfilePageUI'

export const riskProfilePageContentEs: RiskProfilePageContent = {
  pageHeader: {
    eyebrow: 'Evaluación de riesgo',
    title: 'Perfil de riesgo personal',
    description:
      'Responde este breve cuestionario de cinco preguntas para entender qué ajustes de privacidad y seguridad debes priorizar según tu situación específica. El cuestionario se basa en principios de modelado de amenazas, un proceso muy utilizado por profesionales de ciberseguridad.'
  },
  threatModelingBlurb: {
    toggleTitle: '¿Qué es el modelado de amenazas?',
    toggleSubtitle:
      'El modelado de amenazas es un proceso para identificar, comunicar y entender las amenazas y medidas de mitigación relacionadas con proteger algo de valor. Para una persona, "algo de valor" puede ser tu información bancaria, tu nacionalidad, tu orientación sexual, tu estado civil o cualquier otra cosa que quieras proteger.',
    intro:
      'Gran parte de los consejos de privacidad se dan sin tener en cuenta la situación particular de cada persona. Escuchas cosas como "usa una VPN", "usa Signal", "elimina tus redes sociales". El modelado de amenazas consiste en responder esas preguntas antes de recurrir a herramientas específicas.',
    fourQuestionsIntro:
      'Un modelo de amenazas no tiene que ser complicado. En esencia, se reduce a cuatro preguntas:',
    questions: [
      {
        q: '¿Qué quiero proteger?',
        a: 'Tus comunicaciones personales, tu historial de ubicación, tus registros financieros, tu identidad, tus relaciones o tu trabajo profesional. Cualquier cosa que te cause daño si se expone o si alguien accede a ella sin tu consentimiento.'
      },
      {
        q: '¿Quién podría querer acceder a ello?',
        a: 'Podría ser una corporación creando un perfil publicitario, un acosador o expareja abusiva, un empleador, una agencia gubernamental o una persona oportunista con malas intenciones.'
      },
      {
        q: '¿Qué tan probable es esa amenaza, en realidad?',
        a: 'Un periodista que cubre crimen organizado enfrenta un nivel de amenaza distinto al de alguien que solo quiere que Google deje de rastrear sus búsquedas.'
      },
      {
        q: '¿Qué pasa si fallo?',
        a: 'Algunas filtraciones son solo un inconveniente. Otras son peligrosas. Pensar en las consecuencias te ayuda a decidir cuánta incomodidad estás dispuesto a aceptar a cambio de protección.'
      }
    ],
    closing: {
      before:
        'La evaluación a continuación usa tus respuestas para sugerir qué guías priorizar y en qué niveles de riesgo enfocarte. No sustituye un modelo de amenazas completo, pero es un primer paso práctico. Si tu situación es compleja o de alto riesgo, considera realizar una evaluación más detallada. La',
      linkText: 'guía de Autodefensa de Seguridad de EFF',
      after: 'es un excelente recurso gratuito.'
    }
  },
  intro: {
    statCards: [
      { label: '5 preguntas', detail: 'Toma unos 2 minutos' },
      { label: 'Sin cuenta', detail: 'Las respuestas se quedan en tu dispositivo' },
      { label: 'Personalizado', detail: 'Guías adaptadas a tu modelo de amenazas' }
    ],
    disclaimer:
      'No hay respuestas correctas ni incorrectas. Esta evaluación usa tus respuestas para sugerir qué guías priorizar. No recopila ningún dato ni requiere que te identifiques. Si tu situación es compleja o de alto riesgo, considera realizar una evaluación más detallada.',
    startButton: 'Comenzar evaluación →',
    answersDeleted: 'Tus respuestas se eliminaron de este navegador.'
  },
  stepDots: {
    ariaLabel: (current, total) => `Paso ${current} de ${total}`
  },
  questionStep: {
    questionProgress: (current, total) => `Pregunta ${current} de ${total}`,
    backButton: '← Atrás',
    startOverButton: '← Empezar de nuevo',
    nextButton: 'Siguiente →',
    seeProfileButton: 'Ver mi perfil →'
  },
  results: {
    yourRiskProfile: 'Tu perfil de riesgo',
    yourThreatModel: 'Tu modelo de amenazas',
    applySettingsRated: 'Aplica los ajustes calificados como',
    startWithTheseGuides: 'Comienza con estas guías',
    browseAllGuides: 'Ver todas las guías →',
    retakeAssessment: 'Repetir evaluación',
    backToStart: '← Volver al inicio',
    localStorageNote:
      'Tus respuestas se guardan localmente en tu navegador y nunca se envían a ningún lugar.',
    riskLevelLabels: { critical: 'Crítico', high: 'Alto', medium: 'Medio', low: 'Bajo' },
    savedAnswers: {
      heading: 'Tus respuestas guardadas',
      sharedDeviceNote:
        'Cualquier persona que use este navegador puede verlas si abre esta página.',
      deleteButton: 'Eliminar mis respuestas',
      confirmPrompt: '¿Eliminar tus respuestas de este navegador? No se puede deshacer.',
      confirmButton: 'Sí, eliminarlas',
      cancelButton: 'Cancelar'
    }
  }
}
