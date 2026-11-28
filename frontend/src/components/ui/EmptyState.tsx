import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D4EB] bg-[#F7F7FC] px-6 py-12 text-center">
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EDFF] text-[#6845F5]">
        <Icon size={22} />
      </div>
      <h3 className="font-display text-base font-bold text-[#171725]">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#707085]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
