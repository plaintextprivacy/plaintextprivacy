export type ServiceKey =
    'consultation' | 'deviceAudit' | 'riskAssessment' | 'threatModeling' | 'training'

export interface GetHelpContent {
  pageHeader: { eyebrow: string; title: string; description: string }
  // optional notice shown under the header (used by the Spanish page)
  languageNote?: string
  offer: {
    title: string
    services: Array<{ key: ServiceKey; title: string; description: string }>
  }
  howItWorks: {
    title: string
    steps: Array<{ step: string; label: string; detail: string }>
  }
  pricing: {
    title: string
    // before + <strong>emphasis</strong> + after
    intro: { before: string; emphasis: string; after: string }
    ranges: Array<{ label: string; range: string }>
    note: string
  }
  background: {
    title: string
    credentials: string[]
    body: string
  }
  cta: { heading: string; body: string; responseTime: string }
}

export const getHelpContentEn: GetHelpContent = {
  pageHeader: {
    eyebrow: 'Get Help',
    title: 'Personal privacy help',
    description:
        "There are many reasons to want to improve your privacy and security. You might be a journalist protecting your sources, an organizer trying to keep your group safe, a political protestor, or a stay at home parent who's tired of the surveillance state. Regardless of your reasons, you deserve to have control over your data and who gets to access it."
  },
  offer: {
    title: 'What we offer',
    services: [
      {
        key: 'consultation',
        title: 'One-on-one consultation',
        description:
            "A focused session to understand your specific situation and figure out what changes will make a difference for you. We'll talk through your concerns, needs, and devices."
      },
      {
        key: 'deviceAudit',
        title: 'Device audit',
        description:
            'We go through your phone, laptop, or other devices with you to check app permissions, account settings, software, and identify potential vulnerabilities.'
      },
      {
        key: 'riskAssessment',
        title: 'Risk assessment',
        description:
            'A structured look at what you want to protect, who might want access to it, and how likely different threats are in your specific situation. This is the foundation for making good decisions rather than following generic advice.'
      },
      {
        key: 'threatModeling',
        title: 'Threat modeling',
        description:
            'A more in-depth process for people with higher-stakes requirements. We will map out your specific adversaries, their capabilities, and build a practical plan tailored to your needs. Common for journalists, activists, legal professionals, and organizers.'
      },
      {
        key: 'training',
        title: 'Training sessions',
        description:
            'Structured sessions for individuals or groups covering the privacy and security practices that matter most. Designed to be practical and immediately applicable. Available remotely.'
      }
    ]
  },
  howItWorks: {
    title: 'How it works',
    steps: [
      {
        step: '01',
        label: 'REACH OUT',
        detail:
            "Send a brief email describing your situation and what you're hoping to get out of a session. No need for detail - a few sentences is enough."
      },
      {
        step: '02',
        label: 'WE TALK',
        detail:
            "We'll have a short introductory conversation to make sure we're a good fit and clarify what you need before committing to anything."
      },
      {
        step: '03',
        label: 'GET STARTED',
        detail:
            'Sessions are available remotely via video call or in person. Length and format depends on what you need.'
      }
    ]
  },
  pricing: {
    title: 'Pricing',
    intro: {
      before: 'Sessions are available on a ',
      emphasis: 'sliding scale',
      after:
          ". We set a suggested range based on your request, and you pay what you're able to. If money is a barrier, let us know and we'll figure something out together."
    },
    ranges: [
      { label: 'Consultation', range: '$75 – $200 / session' },
      { label: 'Device audit', range: '$100 – $200 / session' },
      { label: 'Threat modeling', range: '$200 – $350 / session' },
      { label: 'Training (group)', range: '$250 – $450 / session' }
    ],
    note: "These are suggested ranges only. Reach out and we'll discuss what works for you."
  },
  background: {
    title: 'Background',
    credentials: [
      'B.S. Computer Science',
      'CompTIA Security+',
      'CompTIA CySA+',
      '6 years in engineering, cybersecurity & IT'
    ],
    body: "I built this site because I kept seeing people overwhelmed by privacy advice that was either too generic or too technical to act on. I've spent hundreds of hours researching all of these topics to develop approachable guides and training materials."
  },
  cta: {
    heading: 'Ready to get started?',
    body: "Send a brief email describing your situation and what you're looking for.",
    responseTime: 'I typically respond within 1–2 business days.'
  }
}