import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'bordered'
}

const variants = {
  default: 'bg-white border border-[#E8E4DC]',
  elevated: 'bg-white shadow-[0_8px_40px_rgba(0,0,0,0.06)]',
  bordered: 'bg-transparent border border-[#1A1A1A]',
}

export default function Card({ variant = 'default', className = '', children, ...props }: CardProps) {
  return (
    <div className={`p-6 ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  )
}
