interface ContextBoxProps {
  title: string
  body: string
  body2?: string
  variant?: 'info' | 'warning'
}

const variantStyles = {
  info: 'bg-[var(--color-info-bg)] text-[#7ec8f8]',
  warning: 'bg-[var(--color-warn-bg)] text-[#c8905a]'
} as const

const titleStyles = {
  info: 'text-[var(--color-info)]',
  warning: 'text-[var(--color-warn)]'
} as const

export const ContextBox = ({ title, body, body2, variant = 'info' }: ContextBoxProps) => (
  <div
    className={`mb-7 rounded-lg border border-border-default p-4 text-body leading-relaxed ${variantStyles[variant]}`}
  >
    <p className={`mb-2 text-body font-medium ${titleStyles[variant]}`}>{title}</p>
    <p style={{ whiteSpace: 'pre-wrap' }}>{body}</p>
    {body2 && <p className='mt-2'>{body2}</p>}
  </div>
)
