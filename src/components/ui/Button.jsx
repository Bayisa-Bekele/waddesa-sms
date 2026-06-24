// src/components/ui/Button.jsx
const VARIANTS = {
  primary: 'bg-forest-600 text-paper hover:bg-forest-700 shadow-card',
  gold: 'bg-gold-400 text-forest-800 hover:bg-gold-300 shadow-card',
  outline: 'bg-transparent border border-forest-600/30 text-forest-700 hover:bg-forest-50',
  ghost: 'bg-transparent text-graphite hover:bg-sage hover:text-forest-700',
  danger: 'bg-terracotta-500 text-paper hover:bg-terracotta-600 shadow-card',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-body font-medium tracking-[-0.01em] transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-500 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
