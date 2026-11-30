interface FilterBarProps {
  categories: string[]
  active: string
  onChange: (cat: string) => void
  /** label for the 'all' pill, and display names keyed by category id */
  allLabel?: string
  categoryNames?: Partial<Record<string, string>>
}

export const FilterBar = ({
  categories,
  active,
  onChange,
  allLabel = 'All guides',
  categoryNames = {}
}: FilterBarProps) => (
  <div className='flex gap-2 pb-1'>
    {['all', ...categories].map((cat) => (
      <button
        key={cat}
        onClick={() => onChange(cat)}
        className={[
          'shrink-0 rounded-full border px-3.5 py-1.5 text-label transition-all',
          active === cat
            ? 'border-accent bg-accent text-black'
            : 'border-border-default bg-transparent text-text-secondary hover:border-accent hover:text-accent'
        ].join(' ')}
      >
        {cat === 'all'
          ? allLabel
          : (categoryNames[cat] ?? cat.charAt(0).toUpperCase() + cat.slice(1))}
      </button>
    ))}
  </div>
)
