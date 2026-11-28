import { Search, X } from 'lucide-react'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  className?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className = '',
}: SearchInputProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        size={15}
        className="pointer-events-none absolute left-3.5 text-[#707085]"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] pl-9 pr-9 text-xs text-[#171725] placeholder-[#707085] shadow-[0_1px_2px_rgba(23,23,37,0.03)] transition-colors focus:border-[#6845F5] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 rounded-md p-1 text-[#707085] hover:bg-[#F0EDFF] hover:text-[#6845F5]"
        >
          <X size={13} />
        </button>
      )}
    </div>
  )
}

export default SearchInput
