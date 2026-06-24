// src/components/layout/Header.jsx
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getRoleById } from '../../data/roles'
import Icon from '../ui/Icon'
import Badge from '../ui/Badge'
import { readStoredValue } from '../../utils/storage'

const ANNOUNCEMENTS_KEY = 'sms_announcements'
const NOTIFICATIONS_KEY = 'sms_notifications'

// Create a BroadcastChannel for cross-tab communication
let channel = null
if (typeof window !== 'undefined') {
  try {
    channel = new BroadcastChannel('announcements_channel')
  } catch (e) {
    // BroadcastChannel not supported
  }
}

export default function Header({ onMenuClick, pageTitle }) {
  const { currentUser, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false)
  const [recentAnnouncements, setRecentAnnouncements] = useState([])
  const role = currentUser ? getRoleById(currentUser.roleId) : null

  // Listen for cross-tab messages
  useEffect(() => {
    if (!channel) return

    const handleMessage = (event) => {
      if (event.data.type === 'NEW_ANNOUNCEMENT') {
        checkUnread()
      }
    }

    channel.addEventListener('message', handleMessage)
    return () => channel.removeEventListener('message', handleMessage)
  }, [])

  // Check for unread announcements
  const checkUnread = useCallback(() => {
    const announcements = readStoredValue(ANNOUNCEMENTS_KEY, [])
    const notifications = readStoredValue(NOTIFICATIONS_KEY, {})
    const userId = currentUser?.id
    const userRoleId = currentUser?.roleId
    
    if (!userId) return

    // Filter announcements visible to user
    const visible = announcements.filter(a => {
      if (a.targetRoles?.includes('all')) return true
      if (userRoleId === 'principal') return true
      return a.targetRoles?.includes(userRoleId)
    })

    setRecentAnnouncements(visible.slice(0, 5))

    const unread = visible.filter(a => {
      return !notifications[a.id]?.readBy?.includes(userId)
    }).length

    setUnreadCount(unread)
  }, [currentUser])

  useEffect(() => {
    checkUnread()
    const interval = setInterval(checkUnread, 1000)
    return () => clearInterval(interval)
  }, [checkUnread])

  // Force check when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        checkUnread()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [checkUnread])

  // Mark all as read
  const markAllAsRead = () => {
    const announcements = readStoredValue(ANNOUNCEMENTS_KEY, [])
    const notifications = readStoredValue(NOTIFICATIONS_KEY, {})
    const userId = currentUser?.id
    
    if (!userId) return

    announcements.forEach(a => {
      if (!notifications[a.id]) {
        notifications[a.id] = { readBy: [], readCount: 0 }
      }
      if (!notifications[a.id].readBy.includes(userId)) {
        notifications[a.id].readBy.push(userId)
        notifications[a.id].readCount = notifications[a.id].readBy.length
      }
    })

    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
    setUnreadCount(0)
    setShowNotificationDropdown(false)
  }

  return (
    <header className="h-16 border-b border-forest-100 bg-white/95 backdrop-blur-sm sticky top-0 z-30 flex items-center px-4 md:px-6 gap-4">
      <button
        onClick={onMenuClick}
        className="md:hidden text-forest-700 p-1.5 -ml-1.5 rounded-md hover:bg-sage"
        aria-label="Open menu"
      >
        <Icon name="menu" size={22} />
      </button>

      <div className="flex-1 min-w-0">
        <h1 className="font-display text-lg md:text-xl text-forest-800 truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="hidden md:flex items-center relative w-64">
        <Icon name="search" size={16} className="absolute left-3 text-graphite/50" />
        <input
          type="text"
          placeholder="Search..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-sage/60 border border-transparent focus:bg-white focus:border-forest-200 focus:outline-none transition-colors"
        />
      </div>

      {/* Notifications Bell with Dropdown */}
      <div className="relative">
        <button
          className="relative p-2 rounded-md text-forest-700 hover:bg-sage transition-colors"
          aria-label="Notifications"
          onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
        >
          <Icon name="bell" size={19} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 rounded-full bg-terracotta-500 text-white text-[10px] font-bold flex items-center justify-center px-1 animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Notification Dropdown */}
        {showNotificationDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowNotificationDropdown(false)} />
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-md border border-forest-100 shadow-lift z-20 overflow-hidden">
              <div className="px-4 py-3 border-b border-forest-100 flex items-center justify-between">
                <span className="font-display text-sm text-forest-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-forest-600 hover:text-forest-700 font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              
              <div className="max-h-72 overflow-y-auto">
                {recentAnnouncements.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Icon name="bell" size={24} className="text-graphite/30 mx-auto mb-2" />
                    <p className="text-sm text-graphite">No notifications</p>
                  </div>
                ) : (
                  recentAnnouncements.map((a) => {
                    const notifications = readStoredValue(NOTIFICATIONS_KEY, {})
                    const isRead = notifications[a.id]?.readBy?.includes(currentUser?.id)
                    const role = getRoleById(a.authorRoleId)
                    return (
                      <div 
                        key={a.id}
                        className={`px-4 py-3 hover:bg-sage/30 cursor-pointer transition-colors border-b border-forest-100 last:border-0 ${
                          !isRead ? 'bg-gold-50/30 border-l-2 border-l-gold-400' : ''
                        }`}
                        onClick={() => {
                          window.location.href = '/announcements'
                        }}
                      >
                        <div className="flex items-start gap-2">
                          <div className="w-6 h-6 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon name={role?.icon || 'megaphone'} size={12} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!isRead ? 'font-semibold text-forest-900' : 'text-forest-700'}`}>
                              {a.title}
                            </p>
                            <p className="text-xs text-graphite truncate">{a.body}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-graphite/60">{a.date}</span>
                              {!isRead && (
                                <Badge tone="gold" className="text-[8px] py-0 px-1.5">
                                  New
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-forest-100 text-center">
                <button
                  onClick={() => {
                    setShowNotificationDropdown(false)
                    window.location.href = '/announcements'
                  }}
                  className="text-xs text-forest-600 hover:text-forest-700 font-medium"
                >
                  View all announcements →
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-md hover:bg-sage transition-colors"
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold font-display shrink-0"
            style={{ backgroundColor: currentUser?.avatarColor || '#1F4D3D' }}
          >
            {currentUser?.fullName?.[0] || '?'}
          </div>
          <div className="hidden lg:flex flex-col items-start leading-tight">
            <span className="text-sm font-medium text-forest-900">{currentUser?.fullName}</span>
            <span className="text-xs text-graphite">{role?.name}</span>
          </div>
          <Icon name="chevron-down" size={15} className="hidden lg:block text-graphite" />
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-md border border-forest-100 shadow-lift py-1.5 z-20">
              <div className="px-3.5 py-2 border-b border-forest-100">
                <p className="text-sm font-medium text-forest-900 truncate">{currentUser?.fullName}</p>
                <p className="text-xs text-graphite truncate">{currentUser?.email}</p>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 text-sm text-terracotta-500 hover:bg-terracotta-400/5 transition-colors"
              >
                <Icon name="log-out" size={16} />
                Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}