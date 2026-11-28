import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  tint?: 'white' | 'subtle' | 'lavender'
}

const tintClasses = {
  white: 'bg-[#FFFFFF] border-[#E9E7F1] shadow-[0_2px_12px_rgba(23,23,37,0.03)]',
  subtle: 'bg-[#F7F7FC] border-[#E9E7F1]',
  lavender: 'bg-[#F0EDFF] border-[#DFD8FF]',
}

export function Card({ children, className = '', tint = 'white' }: CardProps) {
  return (
    <div className={`rounded-2xl border ${tintClasses[tint]} ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  description,
  action,
  accentColor,
  className = '',
}: {
  title: string
  description?: string
  action?: ReactNode
  accentColor?: 'violet' | 'cobalt' | 'mint' | 'orange' | 'coral'
  className?: string
}) {
  const barColors = {
    violet: 'bg-[#6845F5]',
    cobalt: 'bg-[#315BFA]',
    mint: 'bg-[#43CFA4]',
    orange: 'bg-[#FF9B42]',
    coral: 'bg-[#FF625E]',
  }

  return (
    <div
      className={`flex items-start justify-between gap-4 border-b border-[#E9E7F1] px-5 py-4 ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {accentColor && (
          <span
            className={`mt-1 h-4 w-1 shrink-0 rounded-full ${barColors[accentColor]}`}
          />
        )}
        <div>
          <h3 className="font-display text-[15px] font-bold text-[#171725]">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs text-[#707085]">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CardContent({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`p-5 ${className}`}>{children}</div>
}
