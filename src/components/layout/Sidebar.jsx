// src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Icon from '../ui/Icon'
import Badge from '../ui/Badge'
import { readStoredValue } from '../../utils/storage'

const REPORTS_KEY = 'sms_reports'

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: 'dashboard', end: true }],
  },
  {
    label: 'Directory',
    items: [
      { to: '/committees', label: 'Committees', icon: 'layers' },
      { to: '/tasks', label: 'Tasks', icon: 'check-circle' },
      { to: '/accounts', label: 'Accounts', icon: 'users', principalOnly: true },
    ],
  },
  {
    label: 'Records',
    items: [
      { to: '/announcements', label: 'Announcements', icon: 'megaphone' },
      { to: '/reports', label: 'Reports', icon: 'file-text' },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/profile', label: 'My Profile', icon: 'crown' }],
  },
]

export default function Sidebar({ open, onClose }) {
  const { currentUser, currentRole, logout } = useAuth()
  const isPrincipal = currentUser?.roleId === 'principal'
  const [unreadCount, setUnreadCount] = useState(0)

  // Check for unread reports
  useEffect(() => {
    const checkUnread = () => {
      const reports = readStoredValue(REPORTS_KEY, [])
      const userId = currentUser?.id

      if (!userId) return

      const visible = reports.filter(r => {
        if (isPrincipal) return true
        return r.authorId === userId
      })

      const unread = visible.filter(r => !r.readBy?.includes(userId)).length
      setUnreadCount(unread)
    }

    checkUnread()
    const interval = setInterval(checkUnread, 3000)
    return () => clearInterval(interval)
  }, [currentUser, isPrincipal])

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-forest-900/40 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-forest-700 text-paper flex flex-col z-50 transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
      >
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10 shrink-0">
          <div className="w-9 h-9 rounded-md bg-gold-400 flex items-center justify-center shrink-0">
            <Icon name="building" size={19} className="text-forest-800" />
          </div>
          <div className="leading-tight min-w-0">
            <p className="font-display text-[15px] tracking-tight truncate">Waddesa Ifa Boru</p>
            <p className="text-[11px] text-forest-200 truncate">Secondary School</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.principalOnly || isPrincipal
            )
            if (visibleItems.length === 0) return null
            return (
              <div key={section.label}>
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-forest-300">
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isReports = item.to === '/reports'
                    const showBadge = isReports && unreadCount > 0

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${isActive
                            ? 'bg-gold-400 text-forest-800 font-medium'
                            : 'text-forest-100 hover:bg-white/10'
                          }`
                        }
                      >
                        <Icon name={item.icon} size={17} />
                        <span className="flex-1">{item.label}</span>
                        {showBadge && (
                          <span className="min-w-[20px] h-5 rounded-full bg-gold-400 text-forest-800 text-[10px] font-bold flex items-center justify-center px-1.5 animate-pulse">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </NavLink>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="px-3 py-4 border-t border-white/10 shrink-0">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold font-display shrink-0"
              style={{ backgroundColor: currentUser?.avatarColor || '#C99A3D' }}
            >
              {currentUser?.fullName?.[0] || '?'}
            </div>
            <div className="leading-tight min-w-0">
              <p className="text-sm font-medium truncate">{currentUser?.fullName}</p>
              <p className="text-xs text-forest-300 truncate">{currentRole?.name}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-forest-100 hover:bg-white/10 transition-colors"
          >
            <Icon name="log-out" size={17} />
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}