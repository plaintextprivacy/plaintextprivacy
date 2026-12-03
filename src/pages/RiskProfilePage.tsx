import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Trash2 } from 'lucide-react'
import { PageLayout } from '@/components/layout/PageLayout'
import {
  scoreAnswers,
  saveProfile,
  loadProfile,
  clearProfile,
  type Answers,
  type ProfileLevel
} from '@/lib/riskProfile'
import { QUESTIONS as QUESTIONS_EN, PROFILES as PROFILES_EN } from '@/content/riskProfileContent'
import { QUESTIONS_ES, PROFILES_ES } from '@/content/riskProfileContent.es'
import { riskProfilePageContentEn } from '@/content/riskProfilePageUI'
import { riskProfilePageContentEs } from '@/content/riskProfilePageUI.es'
import { useLocale } from '@/lib/useLocale'
import { useUi } from '@/lib/useUi'
import type { GuidesIndex } from '@/types/guide'
import indexDataEn from '@/data/index.json'
import indexDataEs from '@/data/index.es.json'
import { getIcon } from '@/lib/iconMap'

const QUESTIONS_BY_LOCALE = { en: QUESTIONS_EN, es: QUESTIONS_ES }
const PROFILES_BY_LOCALE = { en: PROFILES_EN, es: PROFILES_ES }
const PAGE_CONTENT_BY_LOCALE = { en: riskProfilePageContentEn, es: riskProfilePageContentEs }
const INDEX_BY_LOCALE = { en: indexDataEn, es: indexDataEs }

const ThreatModelingBlurb = () => {
  const locale = useLocale()
  const t = PAGE_CONTENT_BY_LOCALE[locale].threatModelingBlurb
  const [open, setOpen] = useState(false)

  return (
    <div className='mb-8 rounded-xl border border-default bg-bg-secondary'>
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className='flex w-full items-center justify-between px-5 py-4 text-left'
      >
        <div>
          <p className='text-body font-medium text-text-primary'>{t.toggleTitle}</p>
          <p className='mt-0.5 text-label text-text-secondary'>{t.toggleSubtitle}</p>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-text-tertiary transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className='border-t border-default px-5 pb-5 pt-4'>
          <div className='flex flex-col gap-4 text-body leading-relaxed text-text-secondary'>
            <p>{t.intro}</p>
            <p>{t.fourQuestionsIntro}</p>

            <div className='flex flex-col gap-3 rounded-lg bg-bg-tertiary p-4'>
              {t.questions.map(({ q, a }) => (
                <div key={q}>
                  <p className='mb-1 font-medium text-text-primary'>{q}</p>
                  <p>{a}</p>
                </div>
              ))}
            </div>

            <p>
              {t.closing.before}{' '}
              <a
                href='https://ssd.eff.org/module/your-security-plan'
                target='_blank'
                rel='noopener noreferrer'
                className='text-accent underline decoration-dotted underline-offset-2 hover:opacity-80 transition-opacity'
              >
                {t.closing.linkText}
              </a>{' '}
              {t.closing.after}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

const StepDots = ({ total, current }: { total: number; current: number }) => {
  const locale = useLocale()
  const t = PAGE_CONTENT_BY_LOCALE[locale].stepDots

  return (
    <div className='flex items-center gap-1.5' aria-label={t.ariaLabel(current + 1, total)}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={[
            'h-1.5 rounded-full transition-all',
            i === current
              ? 'w-5 bg-accent'
              : i < current
                ? 'w-1.5 bg-accent opacity-40'
                : 'w-1.5 bg-border-default'
          ].join(' ')}
        />
      ))}
    </div>
  )
}

interface QuestionStepProps {
  questionIndex: number
  answers: Answers
  onAnswer: (questionId: string, optionId: string) => void
  onBack: () => void
  onNext: () => void
  isLast: boolean
}

const QuestionStep = ({
  questionIndex,
  answers,
  onAnswer,
  onBack,
  onNext,
  isLast
}: QuestionStepProps) => {
  const locale = useLocale()
  const questions = QUESTIONS_BY_LOCALE[locale]
  const t = PAGE_CONTENT_BY_LOCALE[locale].questionStep
  const question = questions[questionIndex]
  const selected = answers[question.id]

  return (
    <div className='mx-auto max-w-xl'>
      <div className='mb-8'>
        <StepDots total={questions.length} current={questionIndex} />
        <p className='mt-5 text-caption font-medium uppercase tracking-widest text-accent'>
          {question.dimension}
        </p>
        <p className='mt-1 text-caption font-medium uppercase tracking-widest text-text-tertiary'>
          {t.questionProgress(questionIndex + 1, questions.length)}
        </p>
        <h2 className='mt-2 text-heading-md font-medium leading-snug text-text-primary'>
          {question.text}
        </h2>
      </div>

      <div className='flex flex-col gap-2.5'>
        {question.options.map((option) => {
          const isSelected = selected === option.id
          return (
            <button
              key={option.id}
              onClick={() => onAnswer(question.id, option.id)}
              className={[
                'flex w-full flex-col gap-0.5 rounded-xl border px-4 py-3.5 text-left transition-all',
                isSelected
                  ? 'border-accent bg-accent-muted'
                  : 'border-default bg-bg-secondary hover:border-accent'
              ].join(' ')}
            >
              <span
                className={`text-body-md font-medium ${isSelected ? 'text-accent' : 'text-text-primary'}`}
              >
                {option.label}
              </span>
              <span className='text-label text-text-secondary'>{option.detail}</span>
            </button>
          )
        })}
      </div>

      <div className='mt-8 flex items-center justify-between'>
        <button
          onClick={onBack}
          className='text-body text-text-secondary hover:text-text-primary transition-colors'
        >
          {questionIndex > 0 ? t.backButton : t.startOverButton}
        </button>
        <button
          onClick={onNext}
          disabled={!selected}
          className={[
            'rounded-lg px-5 py-2 text-body font-medium transition-all',
            selected
              ? 'bg-accent text-black hover:opacity-90'
              : 'cursor-not-allowed bg-bg-tertiary text-text-tertiary'
          ].join(' ')}
        >
          {isLast ? t.seeProfileButton : t.nextButton}
        </button>
      </div>
    </div>
  )
}

// results
const LEVEL_BORDER: Record<ProfileLevel, string> = {
  standard: 'border-risk-low',
  elevated: 'border-risk-high',
  'high-risk': 'border-risk-critical'
}

const LEVEL_DOT: Record<ProfileLevel, string> = {
  standard: 'bg-risk-low',
  elevated: 'bg-risk-high',
  'high-risk': 'bg-risk-critical'
}

const SavedAnswers = ({ onDelete }: { onDelete: () => void }) => {
  const locale = useLocale()
  const t = PAGE_CONTENT_BY_LOCALE[locale].results
  const [confirming, setConfirming] = useState(false)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (confirming) confirmRef.current?.focus()
    else deleteRef.current?.focus()
  }, [confirming])

  return (
    <section
      aria-labelledby='saved-answers-heading'
      className='mt-8 rounded-xl border border-default bg-bg-secondary p-5'
    >
      <h3 id='saved-answers-heading' className='text-body font-medium text-text-primary'>
        {t.savedAnswers.heading}
      </h3>
      <p className='mt-1 text-label leading-relaxed text-text-secondary'>
        {t.localStorageNote} {t.savedAnswers.sharedDeviceNote}
      </p>
      {confirming ? (
        <div
          role='group'
          aria-labelledby='delete-answers-prompt'
          className='mt-4 rounded-lg border border-risk-critical p-4'
        >
          <p id='delete-answers-prompt' className='text-body text-text-primary'>
            {t.savedAnswers.confirmPrompt}
          </p>
          <div className='mt-3 flex flex-wrap gap-3'>
            <button
              ref={confirmRef}
              onClick={onDelete}
              className='rounded-lg bg-risk-critical px-4 py-2 text-body font-medium text-black transition-opacity hover:opacity-90'
            >
              {t.savedAnswers.confirmButton}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className='rounded-lg border border-default px-4 py-2 text-body text-text-secondary transition-colors hover:border-accent hover:text-text-primary'
            >
              {t.savedAnswers.cancelButton}
            </button>
          </div>
        </div>
      ) : (
        <button
          ref={deleteRef}
          onClick={() => setConfirming(true)}
          className='mt-4 inline-flex items-center gap-2 rounded-lg border border-risk-critical px-4 py-2 text-body text-risk-critical transition-colors hover:bg-bg-tertiary'
        >
          <Trash2 size={15} aria-hidden='true' />
          {t.savedAnswers.deleteButton}
        </button>
      )}
    </section>
  )
}

interface ResultsProps {
  level: ProfileLevel
  answers: Answers
  onReset: () => void
  onDelete: () => void
}

const Results = ({ level, answers, onReset, onDelete }: ResultsProps) => {
  const locale = useLocale()
  const questions = QUESTIONS_BY_LOCALE[locale]
  const profiles = PROFILES_BY_LOCALE[locale]
  const t = PAGE_CONTENT_BY_LOCALE[locale].results
  const { lp } = useUi()
  const { categories } = INDEX_BY_LOCALE[locale] as GuidesIndex
  const allGuides = categories.flatMap((c) => c.guides)

  const profile = profiles[level]
  const startGuides = profile.startWith
    .map((slug) => allGuides.find((g) => g.slug === slug))
    .filter((g) => g !== undefined)

  const dimensionSummary = questions
    .map((q) => {
      const selected = q.options.find((o) => o.id === answers[q.id])
      return selected ? { dimension: q.dimension, label: selected.label } : null
    })
    .filter(Boolean) as { dimension: string; label: string }[]

  return (
    <div className='mx-auto max-w-2xl'>
      {/* profile */}
      <div className={`rounded-xl border-2 ${LEVEL_BORDER[level]} bg-bg-secondary p-6 mb-6`}>
        <div className='flex items-center gap-3 mb-4'>
          <span className={`h-3 w-3 rounded-full ${LEVEL_DOT[level]}`} />
          <p className='text-caption font-medium uppercase tracking-widest text-text-tertiary'>
            {t.yourRiskProfile}
          </p>
        </div>
        <h2 className='text-title-lg font-medium text-text-primary mb-2'>{profile.label}</h2>
        <p className='text-body-md leading-relaxed text-text-secondary'>{profile.summary}</p>
      </div>

      {/* threat model summary */}
      {dimensionSummary.length > 0 && (
        <div className='mb-6 rounded-xl border border-default bg-bg-secondary p-5'>
          <p className='mb-3 text-label font-heavy uppercase tracking-widest text-text-elevated'>
            {t.yourThreatModel}
          </p>
          <div className='flex flex-col gap-2'>
            {dimensionSummary.map(({ dimension, label }) => (
              <div key={dimension} className='flex items-baseline justify-between gap-4'>
                <span className='text-label text-text-tertiary'>{dimension}</span>
                <span className='text-right text-label font-medium text-text-primary'>{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* priority levels */}
      <div className='mb-6'>
        <h3 className='mb-3 text-body font-medium uppercase tracking-widest text-text-tertiary'>
          {t.applySettingsRated}
        </h3>
        <div className='flex flex-wrap gap-2'>
          {profile.priorityLevels.map((lvl) => (
            <span
              key={lvl}
              className={[
                'rounded-full border px-3 py-1 text-label font-medium',
                lvl === 'critical'
                  ? 'border-risk-critical text-risk-critical bg-bg-secondary'
                  : lvl === 'high'
                    ? 'border-risk-high text-risk-high bg-bg-secondary'
                    : lvl === 'medium'
                      ? 'border-accent text-accent bg-bg-secondary'
                      : 'border-risk-low text-risk-low bg-bg-secondary'
              ].join(' ')}
            >
              {t.riskLevelLabels[lvl as keyof typeof t.riskLevelLabels]}
            </span>
          ))}
        </div>
      </div>

      {/* start here */}
      <div className='mb-8'>
        <h3 className='mb-3 text-body font-medium uppercase tracking-widest text-text-tertiary'>
          {t.startWithTheseGuides}
        </h3>
        <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
          {startGuides.map((guide) => (
            <Link
              key={guide!.slug}
              to={lp(`/guides/${guide!.slug}`)}
              className='flex items-center gap-3 rounded-lg border border-default bg-bg-secondary px-4 py-3 transition-all hover:border-accent group'
            >
              <span className='flex h-7 w-7 shrink-0 items-center justify-center text-accent'>
                {getIcon(guide!.icon, { size: 15 })}
              </span>
              <span className='text-body font-medium text-text-primary group-hover:text-accent transition-colors'>
                {guide!.title}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* actions */}
      <div className='flex flex-col gap-3 sm:flex-row'>
        <Link
          to={lp('/guides')}
          className='flex-1 rounded-lg bg-accent px-5 py-2.5 text-center text-body font-medium text-black transition-opacity hover:opacity-90'
        >
          {t.browseAllGuides}
        </Link>
        <button
          onClick={onReset}
          className='flex-1 rounded-lg border border-default px-5 py-2.5 text-body text-text-secondary transition-colors hover:border-accent hover:text-text-primary'
        >
          {t.retakeAssessment}
        </button>
      </div>

      <div className='mt-4 text-center'>
        <button
          onClick={onReset}
          className='text-label text-text-tertiary underline decoration-dotted underline-offset-2 transition-colors hover:text-text-secondary'
        >
          {t.backToStart}
        </button>
      </div>

      <SavedAnswers onDelete={onDelete} />
    </div>
  )
}

type Step = 'intro' | number | 'results'

export const RiskProfilePage = () => {
  const locale = useLocale()
  const t = PAGE_CONTENT_BY_LOCALE[locale]
  const questions = QUESTIONS_BY_LOCALE[locale]

  const [step, setStep] = useState<Step>('intro')
  const [answers, setAnswers] = useState<Answers>({})
  const [level, setLevel] = useState<ProfileLevel | null>(null)
  const [deleted, setDeleted] = useState(false)
  const deletedRef = useRef<HTMLParagraphElement>(null)

  // load existing profile from localStorage on mount
  useEffect(() => {
    const stored = loadProfile()
    if (stored) {
      setAnswers(stored.answers)
      setLevel(stored.level)
      setStep('results')
    }
  }, [])

  // after deleting, move focus to the confirmation so it's read out
  useEffect(() => {
    if (deleted) deletedRef.current?.focus()
  }, [deleted])

  const handleAnswer = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const handleNext = () => {
    if (step === 'intro') {
      setDeleted(false)
      setStep(0)
      return
    }
    if (typeof step === 'number') {
      if (step < questions.length - 1) {
        setStep(step + 1)
        return
      }
      // score and display results — scoreAnswers always uses the canonical
      // English QUESTIONS internally, regardless of which locale is displayed
      const computed = scoreAnswers(answers)
      setLevel(computed)
      saveProfile(answers, computed)
      setStep('results')
    }
  }

  const handleBack = () => {
    if (typeof step === 'number' && step > 0) setStep(step - 1)
    else setStep('intro')
  }

  const handleReset = () => {
    clearProfile()
    setAnswers({})
    setLevel(null)
    setStep('intro')
  }

  const handleDelete = () => {
    handleReset()
    setDeleted(true)
    window.scrollTo({ top: 0 })
  }

  return (
    <PageLayout>
      <div className='border-b border-default px-6 pb-10 pt-10'>
        <div className='mx-auto max-w-5xl'>
          <p className='mb-2.5 text-caption font-medium uppercase tracking-widest text-accent'>
            {t.pageHeader.eyebrow}
          </p>
          <h1 className='mb-3 text-title-md font-medium text-text-primary'>{t.pageHeader.title}</h1>
          <p className='text-body-md leading-relaxed text-text-secondary'>
            {t.pageHeader.description}
          </p>
        </div>
      </div>

      <div className='mx-auto max-w-5xl px-6 py-12'>
        {step === 'intro' && (
          <div className='mx-auto max-w-5xl'>
            {deleted && (
              <p
                ref={deletedRef}
                role='status'
                tabIndex={-1}
                className='mb-6 rounded-lg border border-risk-low bg-bg-secondary px-4 py-3 text-body text-text-primary focus:outline-none'
              >
                {t.intro.answersDeleted}
              </p>
            )}
            <ThreatModelingBlurb />
            <div className='mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3'>
              {t.intro.statCards.map(({ label, detail }) => (
                <div
                  key={label}
                  className='rounded-lg border border-default bg-bg-secondary p-4 text-center'
                >
                  <p className='text-body-md font-medium text-accent'>{label}</p>
                  <p className='mt-1 text-label text-text-secondary'>{detail}</p>
                </div>
              ))}
            </div>
            <p className='mb-6 text-body leading-relaxed text-text-secondary'>
              {t.intro.disclaimer}
            </p>
            <button
              onClick={handleNext}
              className='rounded-lg bg-accent px-6 py-2.5 text-body font-medium text-black hover:opacity-90 transition-opacity'
            >
              {t.intro.startButton}
            </button>
          </div>
        )}

        {typeof step === 'number' && (
          <QuestionStep
            questionIndex={step}
            answers={answers}
            onAnswer={handleAnswer}
            onBack={handleBack}
            onNext={handleNext}
            isLast={step === questions.length - 1}
          />
        )}

        {step === 'results' && level && (
          <Results level={level} answers={answers} onReset={handleReset} onDelete={handleDelete} />
        )}
      </div>
    </PageLayout>
  )
}
