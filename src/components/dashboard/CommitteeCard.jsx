// src/components/dashboard/CommitteeCard.jsx
import Card from '../ui/Card'
import Icon from '../ui/Icon'
import Badge from '../ui/Badge'

export default function CommitteeCard({ role, memberCount = 0, compact = false }) {
  if (!role) return null

  return (
    <Card className="p-4 hover:shadow-lift transition-shadow duration-200">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0">
          <Icon name={role.icon || 'shield'} size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[15px] text-forest-900 truncate">{role.name}</h3>
          </div>
          <p className="text-xs text-graphite mt-0.5 line-clamp-2">{role.summary}</p>
        </div>
      </div>
      {!compact && (
        <div className="mt-3.5 pt-3.5 border-t border-forest-100 flex items-center justify-between">
          <Badge tone="neutral">{role.category || 'General'}</Badge>
          <span className="text-xs text-graphite">
            {memberCount} {memberCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      )}
    </Card>
  )
}