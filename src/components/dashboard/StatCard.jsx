// src/components/dashboard/StatCard.jsx
import Card from '../ui/Card'
import Icon from '../ui/Icon'

export default function StatCard({ label, value, icon, trend, tone = 'forest' }) {
  const toneClasses = {
    forest: 'bg-forest-50 text-forest-600',
    gold: 'bg-gold-50 text-gold-600',
    terracotta: 'bg-terracotta-400/10 text-terracotta-500',
  }

  return (
    <Card className="p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-graphite uppercase tracking-wide mb-2">{label}</p>
        <p className="font-display text-3xl text-forest-900">{value}</p>
        {trend && (
          <p className="text-xs text-forest-500 mt-1.5 flex items-center gap-1">
            <Icon name="trending-up" size={13} />
            {trend}
          </p>
        )}
      </div>
      <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${toneClasses[tone]}`}>
        <Icon name={icon} size={19} />
      </div>
    </Card>
  )
}