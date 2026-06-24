// src/context/AuthContext.jsx
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react'
import { SEED_USERS } from '../data/users'
import { getRoleById } from '../data/roles'
import { readStoredValue, writeStoredValue } from '../utils/storage'
import { apiDelete, apiGet, apiPatch, apiPost } from '../utils/api'

const AuthContext = createContext(null)

const USERS_KEY = 'sms_users'
const SESSION_KEY = 'sms_current_user_id'

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => readStoredValue(USERS_KEY, SEED_USERS))
  const [currentUserId, setCurrentUserId] = useState(() => readStoredValue(SESSION_KEY, null))
  const [authError, setAuthError] = useState('')
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    writeStoredValue(USERS_KEY, users)
  }, [users])

  useEffect(() => {
    writeStoredValue(SESSION_KEY, currentUserId)
  }, [currentUserId])

  useEffect(() => {
    let mounted = true
    apiGet('/users')
      .then(({ users: apiUsers }) => {
        if (!mounted) return
        setUsers(apiUsers)
        setApiOnline(true)
      })
      .catch(() => {
        if (mounted) setApiOnline(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  )

  const currentRole = useMemo(
    () => (currentUser ? getRoleById(currentUser.roleId) : null),
    [currentUser]
  )

  const login = useCallback(
    async (username, password) => {
      setAuthError('')
      if (apiOnline) {
        try {
          const { user, users: apiUsers } = await apiPost('/auth/login', { username, password })
          setUsers(apiUsers)
          setCurrentUserId(user.id)
          return true
        } catch (error) {
          setAuthError(error.message)
          return false
        }
      }

      const found = users.find(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase()
      )
      if (!found) {
        setAuthError('No account found with that username.')
        return false
      }
      if (found.status === 'suspended') {
        setAuthError('This account has been suspended. Contact the Principal.')
        return false
      }
      if (found.password !== password) {
        setAuthError('Incorrect password. Please try again.')
        return false
      }
      setCurrentUserId(found.id)
      return true
    },
    [apiOnline, users]
  )

  const logout = useCallback(() => {
    setCurrentUserId(null)
  }, [])

  // Check if a role already has an active account
  const isRoleTaken = useCallback(
    (roleId) => {
      return users.some((u) => u.roleId === roleId && u.status === 'active')
    },
    [users]
  )

  // ============================================
  // UPDATE USER - For Profile Edit
  // ============================================
  const updateUser = useCallback(async (userId, updatedData) => {
    if (apiOnline) {
      try {
        const { users: apiUsers } = await apiPatch(`/users/${userId}`, updatedData)
        setUsers(apiUsers)
        // Update current user if it's the logged-in user
        if (userId === currentUserId) {
          const updatedCurrentUser = apiUsers.find(u => u.id === userId)
          if (updatedCurrentUser) {
            // currentUser will be updated via the users array
          }
        }
        return { success: true }
      } catch (error) {
        console.error('Failed to update user:', error)
        setAuthError('Failed to update user')
        return { success: false, error: error.message }
      }
    }

    // Local storage update
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, ...updatedData } : u
      )
    )
    
    // Also update current user if it's the logged-in user
    if (userId === currentUserId) {
      // The currentUser will be updated via the users array re-render
    }
    
    return { success: true }
  }, [apiOnline, currentUserId])

  const createUser = useCallback(async (newUser) => {
    // Check if role already has an active account
    if (isRoleTaken(newUser.roleId)) {
      const role = getRoleById(newUser.roleId)
      throw new Error(`"${role?.name}" role already has an active account. Only one account per role is allowed.`)
    }

    if (apiOnline) {
      const { users: apiUsers } = await apiPost('/users', newUser)
      setUsers(apiUsers)
      return
    }

    setUsers((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        status: 'active',
        createdAt: new Date().toISOString().slice(0, 10),
        avatarColor: '#2C5F42',
        ...newUser,
      },
    ])
  }, [apiOnline, isRoleTaken])

  const updateUserStatus = useCallback(async (userId, status) => {
    if (apiOnline) {
      const { users: apiUsers } = await apiPatch(`/users/${userId}/status`, { status })
      setUsers(apiUsers)
      return
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status } : u))
    )
  }, [apiOnline])

  const deleteUser = useCallback(async (userId) => {
    if (apiOnline) {
      const { users: apiUsers } = await apiDelete(`/users/${userId}`)
      setUsers(apiUsers)
      return
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId))
  }, [apiOnline])

  const isUsernameTaken = useCallback(
    (username) => users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase()),
    [users]
  )

  const value = {
    users,
    currentUser,
    currentRole,
    isAuthenticated: !!currentUser,
    authError,
    setAuthError,
    login,
    logout,
    createUser,
    updateUser, // ADDED: For profile editing
    updateUserStatus,
    deleteUser,
    isUsernameTaken,
    isRoleTaken,
    apiOnline,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}