// src/pages/Accounts.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getRoleById } from '../data/roles'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import CreateAccountModal from '../components/auth/CreateAccountModal'

export default function Accounts() {
  const { users, currentUser, updateUserStatus, deleteUser } = useAuth()
  const [showCreate, setShowCreate] = useState(false)
  const [query, setQuery] = useState('')
  const [openMenuId, setOpenMenuId] = useState(null)

  // Filter users based on search query
  const filtered = users.filter((u) =>
    `${u.fullName} ${u.username} ${u.email} ${getRoleById(u.roleId)?.name || ''}`
      .toLowerCase()
      .includes(query.toLowerCase())
  )

  // Handle delete with confirmation
  const handleDelete = (userId, fullName) => {
    if (window.confirm(`Are you sure you want to delete ${fullName}'s account? This action cannot be undone.`)) {
      deleteUser(userId)
      setOpenMenuId(null)
    }
  }

  // Handle status toggle
  const handleStatusToggle = (userId, currentStatus, fullName) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active'
    const action = newStatus === 'suspended' ? 'suspend' : 'reactivate'
    if (window.confirm(`Are you sure you want to ${action} ${fullName}'s account?`)) {
      updateUserStatus(userId, newStatus)
      setOpenMenuId(null)
    }
  }

  // Clear search
  const clearSearch = () => {
    setQuery('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-forest-900">Account Management</h2>
          <p className="text-sm text-graphite mt-1">
            Create and manage accounts for every committee role.
          </p>
        </div>
        <Button 
          onClick={() => setShowCreate(true)} 
          icon={<Icon name="plus" size={16} />}
          className="shrink-0"
        >
          Create Account
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Icon 
          name="search" 
          size={16} 
          className="absolute left-3 top-1/2 -translate-y-1/2 text-graphite/50" 
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search accounts by name, username, email, or role..."
          className="w-full pl-9 pr-8 py-2.5 text-sm rounded-md border border-forest-100 bg-white focus:outline-none focus:ring-2 focus:ring-forest-400/40 focus:border-forest-500 transition-colors"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite/50 hover:text-graphite transition-colors"
          >
            <Icon name="x-circle" size={16} />
          </button>
        )}
      </div>

      {/* Accounts Table - Full width with horizontal scroll */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[500px]">
          <table className="w-full text-sm min-w-[800px]">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-forest-100 bg-sage/40">
                <th className="text-left font-medium text-graphite px-4 py-3 min-w-[200px]">Name</th>
                <th className="text-left font-medium text-graphite px-4 py-3 min-w-[150px]">Role</th>
                <th className="text-left font-medium text-graphite px-4 py-3 min-w-[120px]">Status</th>
                <th className="text-left font-medium text-graphite px-4 py-3 min-w-[120px] hidden md:table-cell">Created</th>
                <th className="text-left font-medium text-graphite px-4 py-3 min-w-[200px] hidden lg:table-cell">Email</th>
                <th className="px-4 py-3 min-w-[100px] text-right sticky right-0 bg-sage/40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-graphite">
                    <Icon name="users" size={32} className="mx-auto text-forest-300 mb-2" />
                    <p>No accounts found matching "<span className="font-medium text-forest-600">{query}</span>"</p>
                    <button 
                      onClick={clearSearch}
                      className="mt-2 text-sm text-forest-600 hover:text-forest-700 font-medium"
                    >
                      Clear search
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const role = getRoleById(u.roleId)
                  const isSelf = u.id === currentUser?.id
                  const isPrincipal = currentUser?.roleId === 'principal'

                  return (
                    <tr key={u.id} className="hover:bg-sage/20 transition-colors">
                      {/* Name with Avatar */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold font-display shrink-0"
                            style={{ backgroundColor: u.avatarColor || '#2C5F42' }}
                          >
                            {u.fullName?.[0] || '?'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-forest-900 truncate">{u.fullName}</p>
                            <p className="text-xs text-graphite truncate">@{u.username}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Icon name={role?.icon || 'shield'} size={14} className="text-forest-500 shrink-0" />
                          <span className="text-ink whitespace-nowrap">{role?.name || 'Unknown'}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <Badge tone={u.status === 'active' ? 'active' : 'suspended'}>
                          <span className="flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-forest-500' : 'bg-terracotta-500'}`} />
                            {u.status || 'inactive'}
                          </span>
                        </Badge>
                      </td>

                      {/* Created Date */}
                      <td className="px-4 py-3 text-graphite hidden md:table-cell whitespace-nowrap">
                        {u.createdAt || 'N/A'}
                      </td>

                      {/* Email */}
                      <td className="px-4 py-3 text-graphite text-xs hidden lg:table-cell truncate max-w-[180px]">
                        {u.email || 'No email'}
                      </td>

                      {/* Actions - Sticky right */}
                      <td className="px-4 py-3 text-right sticky right-0 bg-white shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.05)]">
                        {isSelf ? (
                          <Badge tone="gold">You</Badge>
                        ) : isPrincipal ? (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}
                              className="p-1.5 rounded-md hover:bg-sage text-graphite transition-colors"
                              aria-label="More options"
                            >
                              <Icon name="more-vertical" size={16} />
                            </button>

                            {/* Dropdown Menu */}
                            {openMenuId === u.id && (
                              <>
                                <div 
                                  className="fixed inset-0 z-10" 
                                  onClick={() => setOpenMenuId(null)} 
                                />
                                <div className="absolute right-0 mt-1 w-48 bg-white border border-forest-100 rounded-md shadow-lift z-20 py-1 text-left">
                                  {/* Status Toggle */}
                                  <button
                                    onClick={() => handleStatusToggle(u.id, u.status, u.fullName)}
                                    className={`w-full text-left px-3.5 py-2 text-sm hover:bg-sage/50 transition-colors flex items-center gap-2 ${
                                      u.status === 'active' ? 'text-terracotta-500' : 'text-forest-600'
                                    }`}
                                  >
                                    <Icon 
                                      name={u.status === 'active' ? 'alert-triangle' : 'check-circle'} 
                                      size={14} 
                                    />
                                    {u.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                                  </button>

                                  {/* Delete */}
                                  <button
                                    onClick={() => handleDelete(u.id, u.fullName)}
                                    className="w-full text-left px-3.5 py-2 text-sm text-terracotta-500 hover:bg-terracotta-400/5 transition-colors flex items-center gap-2"
                                  >
                                    <Icon name="trash" size={14} />
                                    Delete Account
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-graphite/50 whitespace-nowrap">View only</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with count */}
        <div className="px-4 py-3 border-t border-forest-100 bg-sage/20 text-xs text-graphite flex justify-between items-center flex-wrap gap-2">
          <span>
            Showing {filtered.length} of {users.length} accounts
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-forest-500" />
              Active: {users.filter(u => u.status === 'active').length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-terracotta-500" />
              Suspended: {users.filter(u => u.status === 'suspended').length}
            </span>
          </div>
        </div>
      </Card>

      {/* Create Account Modal */}
      {showCreate && (
        <CreateAccountModal 
          onClose={() => {
            setShowCreate(false)
            setOpenMenuId(null)
          }} 
        />
      )}
    </div>
  )
}