import { LoaderCircle } from 'lucide-react'

interface LoadingStateProps {
  label?: string
  sublabel?: string
}

export function LoadingState({
  label = 'Loading data...',
  sublabel,
}: LoadingStateProps) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-[#E9E7F1] bg-[#F7F7FC] p-5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0EDFF] text-[#6845F5]">
        <LoaderCircle size={18} className="spin-icon" />
      </div>
      <div>
        <div className="text-sm font-semibold text-[#171725]">{label}</div>
        {sublabel && <div className="text-xs text-[#707085]">{sublabel}</div>}
      </div>
    </div>
  )
}

export default LoadingState
