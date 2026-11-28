import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-[#E9E7F1] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F0EDFF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6845F5]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6845F5]" />
          {eyebrow}
        </div>
        <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#171725] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#707085] sm:text-[15px]">
          {description}
        </p>
      </div>

      {action && <div className="flex shrink-0 items-center gap-2.5">{action}</div>}
    </header>
  )
}

export default PageHeader
