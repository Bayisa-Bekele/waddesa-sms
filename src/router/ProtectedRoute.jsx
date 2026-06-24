// src/router/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

export function PrincipalRoute({ children }) {
  const { currentUser } = useAuth()
  if (currentUser?.roleId !== 'principal') return <Navigate to="/" replace />
  return children
}
