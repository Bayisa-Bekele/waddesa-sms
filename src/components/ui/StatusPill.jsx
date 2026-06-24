// src/components/ui/StatusPill.jsx
import { TASK_STATUS } from '../../data/tasks'
import Icon from './Icon'

const CONFIG = {
  [TASK_STATUS.DONE]: {
    label: 'Done',
    icon: 'check-circle',
    classes: 'bg-forest-50 text-forest-600 border-forest-200',
  },
  [TASK_STATUS.IN_PROGRESS]: {
    label: 'In Progress',
    icon: 'trending-up',
    classes: 'bg-gold-50 text-gold-700 border-gold-200',
  },
  [TASK_STATUS.PENDING]: {
    label: 'Pending',
    icon: 'alert-triangle',
    classes: 'bg-sage text-graphite border-forest-100',
  },
}

export default function StatusPill({ status, onClick, disabled = false }) {
  const cfg = CONFIG[status] || CONFIG[TASK_STATUS.PENDING]
  
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={disabled ? cfg.label : 'Click to update status'}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-transform ${cfg.classes} ${
        disabled ? 'cursor-default' : 'hover:scale-[1.03] cursor-pointer'
      }`}
    >
      <Icon name={cfg.icon} size={13} />
      {cfg.label}
    </button>
  )
}