// src/components/ui/Badge.jsx
const TONES = {
  active: 'bg-forest-50 text-forest-600 border-forest-200',
  suspended: 'bg-terracotta-400/10 text-terracotta-500 border-terracotta-400/30',
  neutral: 'bg-sage text-graphite border-forest-100',
  gold: 'bg-gold-50 text-gold-700 border-gold-200',
}

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}