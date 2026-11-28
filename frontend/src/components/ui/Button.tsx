import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'cobalt'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#6845F5] to-[#8055FF] text-white font-semibold hover:from-[#5B38EB] hover:to-[#7044F5] shadow-[0_6px_18px_rgba(104,69,245,0.28)] active:scale-[0.99] border border-transparent',
  cobalt:
    'bg-[#315BFA] text-white font-semibold hover:bg-[#244CE0] shadow-[0_6px_18px_rgba(49,91,250,0.22)] active:scale-[0.99] border border-transparent',
  secondary:
    'bg-[#FFFFFF] text-[#171725] font-semibold hover:bg-[#F7F7FC] border border-[#E9E7F1] shadow-[0_1px_2px_rgba(23,23,37,0.04)]',
  ghost:
    'bg-transparent text-[#707085] font-medium hover:text-[#171725] hover:bg-[#F0EDFF]/70 border border-transparent',
  danger:
    'bg-[#FFF1F0] text-[#FF625E] font-semibold hover:bg-[#FFE3E1] border border-[#FFD0CD]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-[13px] rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center transition-all duration-150 disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
