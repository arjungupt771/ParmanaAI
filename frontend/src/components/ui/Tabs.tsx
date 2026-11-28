export interface TabItem {
  id: string
  label: string
  count?: number
}

interface TabsProps {
  items: readonly TabItem[]
  activeId: string
  onChange: (id: string) => void
  className?: string
}

export function Tabs({ items, activeId, onChange, className = '' }: TabsProps) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] p-1 ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#FFFFFF] text-[#6845F5] shadow-[0_1px_4px_rgba(23,23,37,0.06)]'
                : 'text-[#707085] hover:text-[#171725]'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  isActive
                    ? 'bg-[#F0EDFF] text-[#6845F5]'
                    : 'bg-[#E9E7F1]/80 text-[#707085]'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
