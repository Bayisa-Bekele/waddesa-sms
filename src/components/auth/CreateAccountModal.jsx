// src/components/auth/CreateAccountModal.jsx
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ASSIGNABLE_ROLES, getRoleById } from '../../data/roles'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'
import Icon from '../ui/Icon'

const AVATAR_PALETTE = ['#1F4D3D', '#4D7F5E', '#C99A3D', '#B6452C', '#D8B158', '#2C5F42', '#5C5C58']

export default function CreateAccountModal({ onClose }) {
  const { createUser, isUsernameTaken, users } = useAuth()
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    roleId: '',
  })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Check if a role already has an active account
  const isRoleTaken = (roleId) => {
    return users.some((u) => u.roleId === roleId && u.status === 'active')
  }

  // Get available roles (roles that don't have active accounts yet)
  const getAvailableRoles = () => {
    return ASSIGNABLE_ROLES.filter((role) => !isRoleTaken(role.id))
  }

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required.'
    if (!form.username.trim()) next.username = 'Username is required.'
    else if (isUsernameTaken(form.username)) next.username = 'That username is already taken.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.'
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    if (!form.roleId) {
      next.roleId = 'Please select a role.'
    } else if (isRoleTaken(form.roleId)) {
      const role = getRoleById(form.roleId)
      next.roleId = `"${role?.name}" role already has an active account. Only one account per role is allowed.`
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    
    setSubmitting(true)
    try {
      await createUser({
        ...form,
        avatarColor: AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)],
        status: 'active',
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setSuccess(true)
      setTimeout(() => onClose(), 1500)
    } catch (error) {
      setErrors({ form: error.message || 'Failed to create account.' })
      setSubmitting(false)
    }
  }

  const availableRoles = getAvailableRoles()
  const hasAvailableRoles = availableRoles.length > 0

  return (
    <div 
      className="fixed inset-0 bg-forest-900/40 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <Card 
        className="max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {success ? (
          // Success State
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-forest-50 text-forest-600 flex items-center justify-center mx-auto mb-3">
              <Icon name="check-circle" size={28} />
            </div>
            <p className="font-display text-xl text-forest-900">Account Created!</p>
            <p className="text-sm text-graphite mt-1">
              {form.fullName} can now sign in with their credentials.
            </p>
            <p className="text-xs text-graphite mt-2">
              Username: <span className="font-mono text-forest-600">@{form.username}</span>
            </p>
          </div>
        ) : (
          // Form State
          <>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-xl text-forest-900">Create Account</h3>
                <p className="text-xs text-graphite mt-0.5">
                  {hasAvailableRoles 
                    ? `${availableRoles.length} roles available to assign`
                    : 'All roles are currently filled!'}
                </p>
              </div>
              <button 
                onClick={onClose} 
                className="text-graphite hover:text-forest-700 transition-colors p-1"
                aria-label="Close"
              >
                <Icon name="x-circle" size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="fullName"
                label="Full Name"
                placeholder="e.g. Marta Alemu"
                value={form.fullName}
                onChange={update('fullName')}
                error={errors.fullName}
                required
              />

              <Input
                id="username"
                label="Username"
                placeholder="e.g. marta.alemu"
                value={form.username}
                onChange={update('username')}
                error={errors.username}
                required
              />

              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="name@greenfield.edu.et"
                value={form.email}
                onChange={update('email')}
                error={errors.email}
                required
              />

              <Input
                id="password"
                label="Temporary Password"
                type="text"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={update('password')}
                error={errors.password}
                required
              />

              <Select
                id="roleId"
                label="Assign Role"
                value={form.roleId}
                onChange={update('roleId')}
                error={errors.roleId}
                required
                disabled={!hasAvailableRoles}
              >
                <option value="">
                  {hasAvailableRoles ? 'Select a role...' : 'No roles available'}
                </option>
                {availableRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name} — {role.category}
                  </option>
                ))}
              </Select>

              {!hasAvailableRoles && (
                <div className="flex items-start gap-2 text-sm text-gold-700 bg-gold-50 border border-gold-200 rounded-md px-3 py-2.5">
                  <Icon name="alert-triangle" size={16} className="mt-0.5 shrink-0" />
                  <span>All 16 committee roles already have active accounts. You can suspend an existing account to free up a role.</span>
                </div>
              )}

              {errors.form && (
                <div className="flex items-start gap-2 text-sm text-terracotta-500 bg-terracotta-400/10 border border-terracotta-400/30 rounded-md px-3 py-2.5">
                  <Icon name="alert-triangle" size={16} className="mt-0.5 shrink-0" />
                  <span>{errors.form}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1" 
                  onClick={onClose}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1" 
                  disabled={submitting || !hasAvailableRoles}
                  icon={submitting ? undefined : <Icon name="plus" size={16} />}
                >
                  {submitting ? 'Creating...' : 'Create Account'}
                </Button>
              </div>
            </form>
          </>
        )}
      </Card>
    </div>
  )
}