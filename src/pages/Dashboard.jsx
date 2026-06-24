// src/pages/Dashboard.jsx
import { useAuth } from '../context/AuthContext'
import { useTasks, useMyTasks } from '../context/TaskContext'
import { ROLES, getRoleById, getRolesByCategory } from '../data/roles'
import StatCard from '../components/dashboard/StatCard'
import CommitteeCard from '../components/dashboard/CommitteeCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import StatusPill from '../components/ui/StatusPill'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { currentUser, users, currentRole } = useAuth()
  const { overallProgress } = useTasks()
  const { tasks: myTasks, progress: myProgress } = useMyTasks()
  const isPrincipal = currentUser?.roleId === 'principal'
  const isVicePrincipal = currentUser?.roleId === 'vice-principal'
  const isCoordinator = currentUser?.roleId === 'school-coordinator'
  const isFinance = currentUser?.roleId === 'finance-officer'
  const isSecurity = currentUser?.roleId === 'school-security'
  const isClubMember = ['girls-club', 'student-council', 'mini-media-club', 'environmental-club', 
    'weekly-class-monitor', 'science-tech-club', 'anti-corruption-club', 'know-your-community', 
    'reading-club', 'sports-club'].includes(currentUser?.roleId)

  // Calculate stats
  const activeCount = users.filter((u) => u.status === 'active').length
  const suspendedCount = users.filter((u) => u.status === 'suspended').length
  const filledCommittees = new Set(users.map((u) => u.roleId)).size

  // Get recent users
  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  // Get committees with members
  const activeCommittees = ROLES
    .map(role => ({
      ...role,
      memberCount: users.filter(u => u.roleId === role.id).length
    }))
    .filter(role => role.memberCount > 0)
    .slice(0, 4)

  // ============================================
  // PRINCIPAL DASHBOARD
  // ============================================
  if (isPrincipal) {
    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} 👑
          </h2>
          <p className="text-sm text-graphite mt-1">
            Here's how the school's committees and accounts look today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            label="Active Accounts" 
            value={activeCount} 
            icon="users" 
            trend="Across all committees" 
          />
          <StatCard 
            label="Committees Filled" 
            value={`${filledCommittees}/${ROLES.length}`} 
            icon="layers" 
            tone="gold" 
          />
          <StatCard 
            label="Tasks Completed" 
            value={`${overallProgress}%`} 
            icon="trending-up" 
            tone="gold" 
            trend="All committee responsibilities" 
          />
          <StatCard 
            label="Suspended Accounts" 
            value={suspendedCount} 
            icon="alert-triangle" 
            tone="terracotta" 
          />
        </div>

        {/* Dashboard Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg text-forest-900">Committee Directory</h3>
              <Link to="/committees" className="text-sm text-forest-600 hover:text-forest-700 font-medium">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeCommittees.map((role) => (
                <CommitteeCard
                  key={role.id}
                  role={role}
                  memberCount={role.memberCount}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg text-forest-900">Recent Accounts</h3>
              <Link to="/accounts" className="text-sm text-forest-600 hover:text-forest-700 font-medium">
                Manage →
              </Link>
            </div>
            <Card className="divide-y divide-forest-100">
              {recentUsers.map((u) => {
                const role = getRoleById(u.roleId)
                return (
                  <div key={u.id} className="flex items-center gap-3 p-3.5">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                      style={{ backgroundColor: u.avatarColor || '#2C5F42' }}
                    >
                      {u.fullName?.[0] || '?'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-forest-900 truncate">{u.fullName}</p>
                      <p className="text-xs text-graphite truncate">{role?.name || 'Unknown'}</p>
                    </div>
                    <Badge tone={u.status === 'active' ? 'active' : 'suspended'}>
                      {u.status}
                    </Badge>
                  </div>
                )
              })}
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // ============================================
  // VICE PRINCIPAL DASHBOARD
  // ============================================
  if (isVicePrincipal) {
    const academicRoles = ['teachers-association', 'department-heads']
    const academicTasks = myTasks.filter(t => academicRoles.includes(t.roleId))
    
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} 🛡️
          </h2>
          <p className="text-sm text-graphite mt-1">
            Vice Principal Dashboard - Overseeing academic management and daily supervision.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Tasks" value={myTasks.length} icon="check-circle" />
          <StatCard label="Completed" value={`${myProgress}%`} icon="trending-up" tone="gold" />
          <StatCard label="Active Teachers" value={users.filter(u => u.status === 'active' && ['teachers-association', 'department-heads'].includes(u.roleId)).length} icon="users" tone="forest" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5">
            <h3 className="font-display text-lg text-forest-900 mb-3">My Tasks</h3>
            <div className="space-y-2">
              {myTasks.slice(0, 5).map(task => (
                <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
                  <span className="text-sm text-ink">{task.text}</span>
                  <StatusPill status={task.status} disabled />
                </div>
              ))}
              {myTasks.length === 0 && <p className="text-sm text-graphite">No tasks assigned.</p>}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-lg text-forest-900 mb-3">Academic Overview</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-ink">Teachers' Association</span>
                <Badge tone="neutral">{users.filter(u => u.roleId === 'teachers-association' && u.status === 'active').length} members</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-ink">Department Heads</span>
                <Badge tone="neutral">{users.filter(u => u.roleId === 'department-heads' && u.status === 'active').length} members</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // ============================================
  // SCHOOL COORDINATOR DASHBOARD
  // ============================================
  if (isCoordinator) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} 🧭
          </h2>
          <p className="text-sm text-graphite mt-1">
            School Coordinator - Coordinating programs, training, and communication.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="My Tasks" value={myTasks.length} icon="check-circle" />
          <StatCard label="Progress" value={`${myProgress}%`} icon="trending-up" tone="gold" />
          <StatCard label="Active Committees" value={filledCommittees} icon="layers" tone="forest" />
        </div>

        <Card className="p-5">
          <h3 className="font-display text-lg text-forest-900 mb-3">My Responsibilities</h3>
          <div className="space-y-2">
            {myTasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
                <span className="text-sm text-ink">{task.text}</span>
                <StatusPill status={task.status} disabled />
              </div>
            ))}
            {myTasks.length === 0 && <p className="text-sm text-graphite">No tasks assigned.</p>}
          </div>
        </Card>
      </div>
    )
  }

  // ============================================
  // FINANCE OFFICER DASHBOARD
  // ============================================
  if (isFinance) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} 💳
          </h2>
          <p className="text-sm text-graphite mt-1">
            Finance Officer - Managing financial records and reports.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="My Tasks" value={myTasks.length} icon="check-circle" />
          <StatCard label="Progress" value={`${myProgress}%`} icon="trending-up" tone="gold" />
          <StatCard label="Active Accounts" value={activeCount} icon="users" tone="forest" />
        </div>

        <Card className="p-5">
          <h3 className="font-display text-lg text-forest-900 mb-3">Financial Responsibilities</h3>
          <div className="space-y-2">
            {myTasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
                <span className="text-sm text-ink">{task.text}</span>
                <StatusPill status={task.status} disabled />
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // ============================================
  // SCHOOL SECURITY DASHBOARD
  // ============================================
  if (isSecurity) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} 🛡️
          </h2>
          <p className="text-sm text-graphite mt-1">
            School Security - Ensuring school safety and managing entry/exit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="My Tasks" value={myTasks.length} icon="check-circle" />
          <StatCard label="Progress" value={`${myProgress}%`} icon="trending-up" tone="gold" />
          <StatCard label="Active Users" value={activeCount} icon="users" tone="forest" />
        </div>

        <Card className="p-5">
          <h3 className="font-display text-lg text-forest-900 mb-3">Security Tasks</h3>
          <div className="space-y-2">
            {myTasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
                <span className="text-sm text-ink">{task.text}</span>
                <StatusPill status={task.status} disabled />
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // ============================================
  // CLUB MEMBER DASHBOARD
  // ============================================
  if (isClubMember) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900">
            Welcome, {currentUser?.fullName?.split(' ')[0]} ✨
          </h2>
          <p className="text-sm text-graphite mt-1">
            {currentRole?.name} - {currentRole?.summary}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="My Tasks" value={myTasks.length} icon="check-circle" />
          <StatCard label="Progress" value={`${myProgress}%`} icon="trending-up" tone="gold" />
          <StatCard label="Committee Members" value={users.filter(u => u.roleId === currentUser?.roleId && u.status === 'active').length} icon="users" tone="forest" />
        </div>

        <Card className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0">
              <Icon name={currentRole?.icon || 'shield'} size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-lg text-forest-900">{currentRole?.name}</h3>
              <p className="text-sm text-graphite mt-1">{currentRole?.summary}</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex-1 h-1.5 rounded-full bg-sage overflow-hidden max-w-[200px]">
                  <div
                    className="h-full bg-forest-500 rounded-full transition-all duration-500"
                    style={{ width: `${myProgress}%` }}
                  />
                </div>
                <span className="text-xs text-graphite">{myProgress}% complete</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-lg text-forest-900 mb-3">My Responsibilities</h3>
          <div className="space-y-2">
            {myTasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
                <span className="text-sm text-ink">{task.text}</span>
                <StatusPill status={task.status} disabled />
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // ============================================
  // DEFAULT / FALLBACK DASHBOARD
  // ============================================
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-forest-900">
          Welcome, {currentUser?.fullName?.split(' ')[0]}
        </h2>
        <p className="text-sm text-graphite mt-1">
          {currentRole?.name} - {currentRole?.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="My Tasks" value={myTasks.length} icon="check-circle" />
        <StatCard label="Progress" value={`${myProgress}%`} icon="trending-up" tone="gold" />
        <StatCard label="Active Users" value={activeCount} icon="users" tone="forest" />
      </div>

      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0">
            <Icon name={currentRole?.icon || 'shield'} size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg text-forest-900">{currentRole?.name}</h3>
            <p className="text-sm text-graphite mt-1">{currentRole?.summary}</p>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex-1 h-1.5 rounded-full bg-sage overflow-hidden max-w-[200px]">
                <div
                  className="h-full bg-forest-500 rounded-full transition-all duration-500"
                  style={{ width: `${myProgress}%` }}
                />
              </div>
              <span className="text-xs text-graphite">{myProgress}% complete</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display text-lg text-forest-900 mb-3">My Tasks</h3>
        <div className="space-y-2">
          {myTasks.map(task => (
            <div key={task.id} className="flex items-center justify-between p-2 hover:bg-sage/30 rounded-md">
              <span className="text-sm text-ink">{task.text}</span>
              <StatusPill status={task.status} disabled />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}