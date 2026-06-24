// src/pages/Tasks.jsx
import { useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../context/TaskContext'
import { ROLES } from '../data/roles'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import TaskRow from '../components/dashboard/TaskRow'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

export default function Tasks() {
  const { currentUser, users } = useAuth()
  const { tasks, progressByRole, overallProgress, toggleAssignee } = useTasks()
  const isPrincipal = currentUser?.roleId === 'principal'
  const [filter, setFilter] = useState('all')
  const [openAssignFor, setOpenAssignFor] = useState(null)

  // Principal sees ALL roles, others see only their role
  const visibleRoles = isPrincipal ? ROLES : ROLES.filter((r) => r.id === currentUser?.roleId)

  // Filter tasks by role and status
  const filteredTasksByRole = useMemo(() => {
    const map = {}
    visibleRoles.forEach((role) => {
      const roleTasks = tasks.filter((t) => t.roleId === role.id)
      map[role.id] = filter === 'all' ? roleTasks : roleTasks.filter((t) => t.status === filter)
    })
    return map
  }, [tasks, visibleRoles, filter])

  const totalAssigned = tasks.filter((t) => (t.assignedUserIds || []).length > 0).length
  const totalTasks = tasks.length

  // Get users for this role (for assignment dropdown)
  const getUsersByRole = (roleId) => {
    return users.filter((u) => u.roleId === roleId && u.status === 'active')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-forest-900">Responsibilities & Tasks</h2>
          <p className="text-sm text-graphite mt-1">
            {isPrincipal
              ? 'Every responsibility from the charter, assigned across all 16 committees.'
              : `Your committee's responsibilities from the charter.`}
          </p>
        </div>
        {isPrincipal && (
          <div className="flex items-center gap-6 text-sm bg-sage/30 rounded-lg px-4 py-2">
            <div className="text-right">
              <p className="font-display text-xl text-forest-900">{overallProgress}%</p>
              <p className="text-xs text-graphite">Overall Complete</p>
            </div>
            <div className="text-right">
              <p className="font-display text-xl text-forest-900">{totalAssigned}/{totalTasks}</p>
              <p className="text-xs text-graphite">Tasks Assigned</p>
            </div>
          </div>
        )}
      </div>

      {/* Filter Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === f.id
                ? 'bg-forest-600 text-white'
                : 'bg-white border border-forest-100 text-graphite hover:bg-sage/50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tasks by Role */}
      <div className="space-y-5">
        {visibleRoles.map((role) => {
          const roleTasks = filteredTasksByRole[role.id] || []
          const progress = progressByRole(role.id)
          const roleUsers = getUsersByRole(role.id)
          
          // Skip if no tasks match filter
          if (roleTasks.length === 0 && filter !== 'all') return null
          if (roleTasks.length === 0 && filter === 'all') return null

          return (
            <Card key={role.id} className="overflow-hidden">
              {/* Role Header */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-forest-100 bg-sage/30">
                <div className="w-8 h-8 rounded-md bg-white text-forest-600 flex items-center justify-center shrink-0">
                  <Icon name={role.icon || 'shield'} size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-forest-900 truncate">{role.name}</p>
                  <p className="text-xs text-graphite truncate">{role.category}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-24 h-1.5 rounded-full bg-white overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-forest-500 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <Badge tone={progress === 100 ? 'active' : 'neutral'}>
                    {progress}%
                  </Badge>
                </div>
              </div>

              {/* Task List */}
              <div className="divide-y divide-forest-100">
                {roleTasks.length === 0 ? (
                  <p className="text-sm text-graphite px-4 py-5 text-center">
                    No tasks match this filter.
                  </p>
                ) : (
                  roleTasks.map((task) => (
                    <div key={task.id}>
                      <TaskRow 
                        task={task} 
                        canEdit={isPrincipal || role.id === currentUser?.roleId} 
                      />
                      {/* Assignment Dropdown - Only for Principal */}
                      {isPrincipal && (
                        <div className="px-4 pb-3 -mt-1">
                          <AssignDropdown
                            task={task}
                            users={roleUsers}
                            assignedIds={task.assignedUserIds || []}
                            onToggleAssignee={(userId) => toggleAssignee(task.id, userId)}
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          )
        })}
      </div>

      {/* Empty State */}
      {visibleRoles.every(role => {
        const roleTasks = tasks.filter(t => t.roleId === role.id)
        return roleTasks.length === 0
      }) && (
        <Card className="p-12 text-center">
          <Icon name="check-circle" size={48} className="text-forest-300 mx-auto mb-4" />
          <h3 className="font-display text-lg text-forest-900">All caught up!</h3>
          <p className="text-graphite mt-1">No tasks found for any committee.</p>
        </Card>
      )}
    </div>
  )
}

// ============================================
// Assignment Dropdown Component
// ============================================
function AssignDropdown({ task, users, assignedIds, onToggleAssignee }) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Get current assignees
  const currentAssignees = users.filter((u) => assignedIds.includes(u.id))
  
  // Filter users by search
  const filteredUsers = users.filter((u) =>
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Toggle dropdown
  const toggleDropdown = () => {
    setIsOpen(!isOpen)
    setSearchTerm('')
  }

  // Handle assign/unassign
  const handleToggle = (userId) => {
    onToggleAssignee(userId)
  }

  // Display text
  const getDisplayText = () => {
    if (currentAssignees.length === 0) {
      return 'Assign to someone'
    }
    if (currentAssignees.length === 1) {
      return `Assigned to: ${currentAssignees[0].fullName}`
    }
    return `Assigned to ${currentAssignees.length} people`
  }

  // Check if user is assigned
  const isAssigned = (userId) => assignedIds.includes(userId)

  return (
    <div className="relative inline-block">
      {/* Assign Button */}
      <button
        onClick={toggleDropdown}
        className="text-xs text-forest-600 hover:text-forest-700 font-medium flex items-center gap-1.5 transition-colors"
      >
        <Icon name="users" size={12} />
        <span>{getDisplayText()}</span>
        <Icon name="chevron-down" size={12} className={isOpen ? 'rotate-180' : ''} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={toggleDropdown} />
          <div className="absolute left-0 mt-1 w-64 bg-white border border-forest-100 rounded-md shadow-lift z-20 py-1">
            {/* Header */}
            <div className="px-3.5 pt-2 pb-1.5 border-b border-forest-100">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-graphite">
                Select members to assign
              </p>
            </div>

            {/* Search */}
            <div className="px-3 py-2 border-b border-forest-100">
              <div className="relative">
                <Icon name="search" size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-graphite/50" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>

            {/* User List */}
            <div className="max-h-48 overflow-y-auto py-1">
              {users.length === 0 ? (
                <p className="text-xs text-graphite/60 px-3.5 py-3 text-center">
                  No active users in this role.
                </p>
              ) : filteredUsers.length === 0 ? (
                <p className="text-xs text-graphite/60 px-3.5 py-3 text-center">
                  No users match your search.
                </p>
              ) : (
                filteredUsers.map((user) => {
                  const checked = isAssigned(user.id)
                  return (
                    <button
                      key={user.id}
                      onClick={() => handleToggle(user.id)}
                      className="w-full text-left px-3.5 py-2 hover:bg-sage/50 text-sm text-ink flex items-center gap-3 transition-colors"
                    >
                      {/* Checkbox */}
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-forest-600 border-forest-600'
                            : 'bg-white border-forest-200'
                        }`}
                      >
                        {checked && (
                          <Icon name="check-circle" size={11} className="text-white" strokeWidth={3} />
                        )}
                      </span>
                      
                      {/* Avatar */}
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold shrink-0"
                        style={{ backgroundColor: user.avatarColor || '#2C5F42' }}
                      >
                        {user.fullName?.[0] || '?'}
                      </div>
                      
                      {/* Name & Username */}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-forest-900 truncate">{user.fullName}</p>
                        <p className="text-xs text-graphite truncate">@{user.username}</p>
                      </div>
                    </button>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-3.5 pt-1.5 pb-1.5 border-t border-forest-100 mt-1 flex justify-between items-center">
              <span className="text-xs text-graphite">
                {currentAssignees.length} assigned
              </span>
              <button
                onClick={toggleDropdown}
                className="text-xs font-medium text-forest-600 hover:text-forest-700"
              >
                Done
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}