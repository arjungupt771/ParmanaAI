import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  maxWidthClass?: string
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-2xl',
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171725]/35 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-transparent"
      />

      <div
        className={`relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] shadow-[0_24px_60px_rgba(23,23,37,0.16)] ${maxWidthClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E9E7F1] bg-[#F7F7FC] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#171725]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#707085]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#707085] hover:bg-[#E9E7F1]/60 hover:text-[#171725]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  )
}

export default Modal
