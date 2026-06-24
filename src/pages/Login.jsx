// src/pages/Login.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import Icon from '../components/ui/Icon'
import { ROLES, getRoleById, ROLE_CATEGORIES } from '../data/roles'
import { readStoredValue } from '../utils/storage'

export default function Login() {
  const { login, authError } = useAuth()
  const [username, setUsername] = useState('')
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [roleError, setRoleError] = useState('')

  // Load users from localStorage
  useEffect(() => {
    const storedUsers = readStoredValue('sms_users', [])
    setUsers(storedUsers)
  }, [])

  // Find user as they type username
  useEffect(() => {
    if (username.trim()) {
      const found = users.find(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase()
      )
      setSelectedUser(found || null)
      
      if (found) {
        setSelectedRoleId(found.roleId)
        setRoleError('')
      } else {
        setSelectedRoleId('')
      }
    } else {
      setSelectedUser(null)
      setSelectedRoleId('')
    }
  }, [username, users])

  const getRoleInfo = (roleId) => {
    const role = getRoleById(roleId)
    return role
  }

  const getAvailableRoles = () => {
    const roleIds = users.map(u => u.roleId)
    return ROLES.filter(r => roleIds.includes(r.id))
  }

  const validateRole = () => {
    if (!selectedUser) {
      setRoleError('Please enter a valid username first.')
      return false
    }
    
    if (selectedUser.roleId !== selectedRoleId) {
      setRoleError(`"${selectedUser.fullName}" is not a "${getRoleById(selectedRoleId)?.name}". Please select the correct role.`)
      return false
    }
    
    setRoleError('')
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateRole()) return
    
    setSubmitting(true)
    setTimeout(async () => {
      await login(username, password)
      setSubmitting(false)
    }, 350)
  }

  const demoAccounts = [
    { username: 'principal', label: 'Principal', role: 'principal' },
    { username: 'vprincipal', label: 'Vice Principal', role: 'vice-principal' },
    { username: 'coordinator', label: 'School Coordinator', role: 'school-coordinator' },
    { username: 'finance', label: 'Finance Officer', role: 'finance-officer' },
    { username: 'girlsclub', label: "Girls' Club", role: 'girls-club' },
  ]

  return (
    <div className="min-h-screen flex bg-paper">
      {/* Left: brand / signature panel */}
      <div className="hidden lg:flex lg:w-[44%] bg-forest-700 relative overflow-hidden flex-col justify-between p-12">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-gold-400 flex items-center justify-center">
            <Icon name="building" size={21} className="text-forest-800" />
          </div>
          <span className="font-display text-xl text-paper tracking-tight">Waddesa Ifa Boru</span>
        </div>

        <div className="relative z-10">
          <p className="font-display text-3xl text-paper leading-tight mb-4 max-w-sm">
            One school, sixteen committees, one shared record.
          </p>
          <p className="text-forest-200 text-sm max-w-sm leading-relaxed mb-8">
            Every club and office in the school charter — from the Vice Principal's
            desk to the Sports Club — gets its own account and its own dashboard.
          </p>

          <div className="grid grid-cols-4 gap-2 max-w-sm">
            {ROLES.slice(1, 13).map((role) => (
              <div
                key={role.id}
                className="w-full aspect-square rounded-md bg-white/10 border border-white/10 flex items-center justify-center text-forest-100"
                title={role.name}
              >
                <Icon name={role.icon} size={16} />
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-forest-300">
          © {new Date().getFullYear()} Waddesa Ifa Boru Secondary School. Internal use only.
        </p>
      </div>

      {/* Right: login form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-10 h-10 rounded-md bg-forest-600 flex items-center justify-center">
              <Icon name="building" size={21} className="text-gold-300" />
            </div>
            <span className="font-display text-xl text-forest-800">Waddesa Ifa Boru</span>
          </div>

          <h2 className="font-display text-2xl text-forest-900 mb-1.5">Welcome back</h2>
          <p className="text-sm text-graphite mb-8">
            Enter your username, select your role, and enter your password.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                id="username"
                label="Username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
              />
              
              {selectedUser && (
                <div className="mt-2 p-3 bg-sage/30 rounded-md border border-forest-100 flex items-center gap-3 animate-in slide-in-from-top-1 duration-200">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                    style={{ backgroundColor: selectedUser.avatarColor || '#2C5F42' }}
                  >
                    {selectedUser.fullName?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-forest-900">{selectedUser.fullName}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-graphite">
                        {getRoleInfo(selectedUser.roleId)?.name || 'Unknown Role'}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        selectedUser.status === 'active' 
                          ? 'bg-forest-50 text-forest-600' 
                          : 'bg-terracotta-50 text-terracotta-500'
                      }`}>
                        {selectedUser.status}
                      </span>
                    </div>
                  </div>
                  <Icon name="check-circle" size={16} className="text-forest-500" />
                </div>
              )}

              {username.trim() && !selectedUser && (
                <div className="mt-2 p-2 bg-terracotta-50 rounded-md border border-terracotta-200 text-terracotta-500 text-xs flex items-center gap-2">
                  <Icon name="alert-triangle" size={14} />
                  <span>No account found with username "{username}"</span>
                </div>
              )}
            </div>

            <div>
              <Select
                id="role"
                label="Select Your Role"
                value={selectedRoleId}
                onChange={(e) => {
                  setSelectedRoleId(e.target.value)
                  setRoleError('')
                }}
                required
                error={roleError}
              >
                <option value="">-- Select your role --</option>
                {getAvailableRoles().map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.icon} {role.name} — {role.category}
                  </option>
                ))}
              </Select>
              
              {selectedUser && selectedRoleId && selectedUser.roleId !== selectedRoleId && (
                <div className="mt-2 p-2 bg-gold-50 rounded-md border border-gold-200 text-gold-700 text-xs flex items-center gap-2">
                  <Icon name="alert-triangle" size={14} />
                  <span>
                    {selectedUser.fullName} is a "{getRoleById(selectedUser.roleId)?.name}", 
                    not "{getRoleById(selectedRoleId)?.name}"
                  </span>
                </div>
              )}
            </div>

            <div className="relative">
              <Input
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-[34px] text-xs text-graphite hover:text-forest-700"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {authError && (
              <div className="flex items-start gap-2 text-sm text-terracotta-500 bg-terracotta-400/10 border border-terracotta-400/30 rounded-md px-3 py-2.5">
                <Icon name="alert-triangle" size={16} className="mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <Button type="submit" className="w-full mt-2" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <Icon name="arrow-right" size={16} />}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-forest-100">
            <p className="text-xs font-medium text-graphite mb-3">Quick login (click any role)</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => {
                const user = users.find(u => u.username === account.username)
                const isActive = user?.status === 'active'
                return (
                  <button
                    key={account.username}
                    onClick={() => {
                      if (isActive) {
                        setUsername(account.username)
                        setSelectedRoleId(user?.roleId || '')
                        setPassword(user?.password || 'password123')
                      }
                    }}
                    disabled={!isActive}
                    className={`text-left px-3 py-2 rounded-md text-xs transition-colors ${
                      isActive
                        ? 'bg-sage/60 hover:bg-sage text-forest-800'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{account.label}</span>
                      {!isActive && <span className="text-[8px] text-terracotta-500">(suspended)</span>}
                    </div>
                    <span className="text-[10px] text-graphite/60">@{account.username}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-forest-100">
            <p className="text-xs text-graphite text-center">
              For security, each role has a unique account. Contact the Principal if you need access.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}