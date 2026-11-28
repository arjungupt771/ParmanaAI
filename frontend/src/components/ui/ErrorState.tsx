import { AlertCircle, RotateCcw } from 'lucide-react'
import Button from './Button'

interface ErrorStateProps {
  title?: string
  message: string
  hint?: string
  onRetry?: () => void
  retryDisabled?: boolean
}

export function ErrorState({
  title = 'Request could not be completed',
  message,
  hint,
  onRetry,
  retryDisabled = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-[#FFD0CE] bg-[#FFF0EF] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF625E] text-white">
          <AlertCircle size={16} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-[#171725]">{title}</h4>
          <p className="mt-0.5 text-xs text-[#171725]/85">{message}</p>
          {hint && <p className="mt-1 text-[11px] text-[#707085]">{hint}</p>}
        </div>
      </div>

      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          disabled={retryDisabled}
          className="shrink-0"
        >
          <RotateCcw size={13} />
          Retry
        </Button>
      )}
    </div>
  )
}

export default ErrorState
