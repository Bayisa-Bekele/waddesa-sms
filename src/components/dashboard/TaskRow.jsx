// src/components/dashboard/TaskRow.jsx
import { useAuth } from '../../context/AuthContext'
import { useTasks } from '../../context/TaskContext'
import StatusPill from '../ui/StatusPill'
import Icon from '../ui/Icon'

const MAX_VISIBLE_AVATARS = 3

export default function TaskRow({ task, canEdit }) {
  const { users } = useAuth()
  const { cycleStatus } = useTasks()
  
  const assigneeIds = task.assignedUserIds || []
  const assignees = assigneeIds
    .map((id) => users.find((u) => u.id === id))
    .filter(Boolean)
  
  const visible = assignees.slice(0, MAX_VISIBLE_AVATARS)
  const overflow = assignees.length - visible.length

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-sage/20 transition-colors">
      {/* Status Icon */}
      <Icon
        name={task.status === 'done' ? 'check-circle' : 'file-text'}
        size={16}
        className={task.status === 'done' ? 'text-forest-500 shrink-0' : 'text-graphite/50 shrink-0'}
      />
      
      {/* Task Text */}
      <p
        className={`text-sm flex-1 min-w-0 ${
          task.status === 'done' ? 'text-graphite line-through' : 'text-ink'
        }`}
      >
        {task.text}
      </p>
      
      {/* Assignees Avatars */}
      {assignees.length > 0 ? (
        <div className="flex items-center -space-x-1.5 shrink-0">
          {visible.map((u) => (
            <div
              key={u.id}
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold font-display border-2 border-white"
              style={{ backgroundColor: u.avatarColor || '#2C5F42' }}
              title={u.fullName}
            >
              {u.fullName?.[0] || '?'}
            </div>
          ))}
          {overflow > 0 && (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center bg-sage text-graphite text-[10px] font-semibold border-2 border-white"
              title={`+${overflow} more`}
            >
              +{overflow}
            </div>
          )}
        </div>
      ) : (
        <span className="text-xs text-graphite/60 shrink-0 hidden sm:inline">
          Unassigned
        </span>
      )}
      
      {/* Status Pill */}
      <StatusPill
        status={task.status}
        disabled={!canEdit}
        onClick={() => canEdit && cycleStatus(task.id)}
      />
    </div>
  )
}