export interface RiskProfilePageContent {
  pageHeader: { eyebrow: string; title: string; description: string }
  threatModelingBlurb: {
    toggleTitle: string
    toggleSubtitle: string
    intro: string
    fourQuestionsIntro: string
    questions: Array<{ q: string; a: string }>
    closing: { before: string; linkText: string; after: string }
  }
  intro: {
    statCards: Array<{ label: string; detail: string }>
    disclaimer: string
    startButton: string
    answersDeleted: string
  }
  stepDots: { ariaLabel: (current: number, total: number) => string }
  questionStep: {
    questionProgress: (current: number, total: number) => string
    backButton: string
    startOverButton: string
    nextButton: string
    seeProfileButton: string
  }
  results: {
    yourRiskProfile: string
    yourThreatModel: string
    applySettingsRated: string
    startWithTheseGuides: string
    browseAllGuides: string
    retakeAssessment: string
    backToStart: string
    localStorageNote: string
    riskLevelLabels: Record<'critical' | 'high' | 'medium' | 'low', string>
    savedAnswers: {
      heading: string
      sharedDeviceNote: string
      deleteButton: string
      confirmPrompt: string
      confirmButton: string
      cancelButton: string
    }
  }
}

export const riskProfilePageContentEn: RiskProfilePageContent = {
  pageHeader: {
    eyebrow: 'Risk Assessment',
    title: 'Personal risk profile',
    description:
      'Use this short five question quiz to help you understand which privacy and security settings to prioritize first based on your specific situation. The quiz is designed with threat modeling principles in mind, which is a process widely used by cybersecurity professionals.'
  },
  threatModelingBlurb: {
    toggleTitle: 'What is threat modeling?',
    toggleSubtitle:
      'Threat modeling is a process to identify, communicate, and understand threats and mitigations related to protecting something of value. For individuals, "something of value" can be your banking information, nationality, sexual orientation, marital status, or anything else you wish to protect.',
    intro:
      'A lot of privacy advice is given without considering a person\'s individual situation. You hear "use a VPN," "use Signal," "delete your social media". Threat modeling is the practice of answering those questions before reaching for tools.',
    fourQuestionsIntro:
      "A threat model doesn't have to be complicated. At its core it's four questions:",
    questions: [
      {
        q: 'What do I want to protect?',
        a: 'Your personal communications, location history, financial records, identity, relationships, or professional work. Anything that would cause harm if exposed or accessed by someone without your consent.'
      },
      {
        q: 'Who might want access to it?',
        a: 'This could be a corporation building an advertising profile, a stalker or abusive ex-partner, an employer, a government agency, or a opportunistic criminal.'
      },
      {
        q: 'How likely is that threat, really?',
        a: 'A journalist covering organized crime has a different threat level than someone who just wants to stop Google from tracking their searches.'
      },
      {
        q: 'What happens if I fail?',
        a: "Some exposures are inconvenient. Others are dangerous. Thinking about consequences helps you decide how much friction you're willing to accept in exchange for protection."
      }
    ],
    closing: {
      before:
        "The assessment below uses your answers to suggest which guides to prioritize and which risk levels to focus on. It's not a substitute for a full threat model, but it's a practical first step. If your situation is complex or high-stakes, consider working through a more detailed assessment. The",
      linkText: "EFF's Security Self-Defense guide",
      after: 'is an excellent free resource.'
    }
  },
  intro: {
    statCards: [
      { label: '5 questions', detail: 'Takes about 2 minutes' },
      { label: 'No account', detail: 'Answers stay on your device' },
      { label: 'Personalized', detail: 'Guides tailored to your threat model' }
    ],
    disclaimer:
      'There are no right or wrong answers. This assessment uses your responses to suggest which guides to prioritize. It does not collect any data or require you to identify yourself. If your situation is complex or high-stakes, consider working through a more detailed assessment.',
    startButton: 'Start assessment →',
    answersDeleted: 'Your answers were deleted from the browser'
  },
  stepDots: {
    ariaLabel: (current, total) => `Step ${current} of ${total}`
  },
  questionStep: {
    questionProgress: (current, total) => `Question ${current} of ${total}`,
    backButton: '← Back',
    startOverButton: '← Start over',
    nextButton: 'Next →',
    seeProfileButton: 'See my profile →'
  },
  results: {
    yourRiskProfile: 'Your risk profile',
    yourThreatModel: 'Your threat model',
    applySettingsRated: 'Apply settings rated',
    startWithTheseGuides: 'Start with these guides',
    browseAllGuides: 'Browse all guides →',
    retakeAssessment: 'Retake assessment',
    backToStart: '← Back to start',
    localStorageNote: 'Your answers are saved locally in your browser and never sent anywhere.',
    riskLevelLabels: { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' },
    savedAnswers: {
      heading: 'Your saved answers',
      sharedDeviceNote: 'Anyone who uses this browser can see them by opening this page.',
      deleteButton: 'Delete my answers',
      confirmPrompt: 'Delete your answers from this browser? This can’t be undone.',
      confirmButton: 'Yes, delete them',
      cancelButton: 'Cancel'
    }
  }
}
