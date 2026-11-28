import type { ReactNode } from 'react'
import type { BadgeTone } from '../../utils/verdict'

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-[#E9FAF4] text-[#118C67] border-[#BBEEDB]',
  error: 'bg-[#FFF0EF] text-[#D93B37] border-[#FFD0CE]',
  warning: 'bg-[#FFF5EA] text-[#C86A14] border-[#FFE0BF]',
  accent: 'bg-[#F0EDFF] text-[#6845F5] border-[#DCD4FF]',
  info: 'bg-[#EDF2FF] text-[#315BFA] border-[#CEDBFF]',
  neutral: 'bg-[#F7F7FC] text-[#707085] border-[#E9E7F1]',
}

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export default Badge
