import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string
  description: string
  icon: LucideIcon
  tone?: 'violet' | 'cobalt' | 'mint' | 'orange' | 'coral' | 'default'
}

const cardStyles = {
  violet: {
    container: 'bg-[#F0EDFF] border-[#DFD8FF]',
    iconBox: 'bg-[#6845F5] text-white',
    label: 'text-[#5535D6]',
    value: 'text-[#171725]',
  },
  cobalt: {
    container: 'bg-[#EDF2FF] border-[#D3E0FF]',
    iconBox: 'bg-[#315BFA] text-white',
    label: 'text-[#2347CC]',
    value: 'text-[#171725]',
  },
  mint: {
    container: 'bg-[#E9FAF4] border-[#C2F0DF]',
    iconBox: 'bg-[#43CFA4] text-white',
    label: 'text-[#118C67]',
    value: 'text-[#171725]',
  },
  orange: {
    container: 'bg-[#FFF5EA] border-[#FFE1C2]',
    iconBox: 'bg-[#FF9B42] text-white',
    label: 'text-[#C86A14]',
    value: 'text-[#171725]',
  },
  coral: {
    container: 'bg-[#FFF0EF] border-[#FFD3D0]',
    iconBox: 'bg-[#FF625E] text-white',
    label: 'text-[#D93B37]',
    value: 'text-[#171725]',
  },
  default: {
    container: 'bg-[#F7F7FC] border-[#E9E7F1]',
    iconBox: 'bg-[#FFFFFF] text-[#6845F5] border border-[#E9E7F1]',
    label: 'text-[#707085]',
    value: 'text-[#171725]',
  },
}

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  tone = 'default',
}: MetricCardProps) {
  const s = cardStyles[tone]

  return (
    <div
      className={`rounded-2xl border p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(23,23,37,0.06)] ${s.container}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={`text-xs font-bold uppercase tracking-wider ${s.label}`}>
          {label}
        </span>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-xs ${s.iconBox}`}
        >
          <Icon size={17} />
        </div>
      </div>

      <div
        className={`font-display mt-3 text-3xl font-extrabold tracking-tight tabular-nums ${s.value}`}
      >
        {value}
      </div>
      <div className="mt-1.5 text-xs text-[#707085]">{description}</div>
    </div>
  )
}

export default MetricCard
