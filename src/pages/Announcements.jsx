// src/pages/Announcements.jsx
import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { getRoleById, ROLES, ASSIGNABLE_ROLES } from '../data/roles'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Badge from '../components/ui/Badge'
import { readStoredValue, writeStoredValue } from '../utils/storage'
import { apiGet, apiPost } from '../utils/api'

const ANNOUNCEMENTS_KEY = 'sms_announcements'
const NOTIFICATIONS_KEY = 'sms_notifications'
const COMMENTS_KEY = 'sms_comments'

const SEED_ANNOUNCEMENTS = [
  {
    id: 1,
    title: 'Term 2 academic calendar released',
    body: 'Department Heads should confirm subject schedules with the School Coordinator by Friday.',
    authorRoleId: 'school-coordinator',
    targetRoles: ['all'],
    date: '2026-06-20',
    scheduledDate: null,
    createdAt: '2026-06-20T10:00:00',
  },
  {
    id: 2,
    title: 'Science & Tech exhibition — request for entries',
    body: 'The Science & Tech Club is collecting student project proposals through next week.',
    authorRoleId: 'science-tech-club',
    targetRoles: ['all'],
    date: '2026-06-18',
    scheduledDate: null,
    createdAt: '2026-06-18T10:00:00',
  },
  {
    id: 3,
    title: 'Updated entry/exit log procedure',
    body: 'School Security has introduced a new sign-in sheet for all visitors effective immediately.',
    authorRoleId: 'school-security',
    targetRoles: ['all'],
    date: '2026-06-15',
    scheduledDate: null,
    createdAt: '2026-06-15T10:00:00',
  },
]

// Create a BroadcastChannel for cross-tab communication
let channel = null
if (typeof window !== 'undefined') {
  try {
    channel = new BroadcastChannel('announcements_channel')
  } catch (e) {
    // BroadcastChannel not supported
  }
}

export default function Announcements() {
  const { currentUser, currentRole, users } = useAuth()
  const isPrincipal = currentUser?.roleId === 'principal'
  const [announcements, setAnnouncements] = useState(() =>
    readStoredValue(ANNOUNCEMENTS_KEY, SEED_ANNOUNCEMENTS)
  )
  const [notifications, setNotifications] = useState(() =>
    readStoredValue(NOTIFICATIONS_KEY, {})
  )
  const [comments, setComments] = useState(() =>
    readStoredValue(COMMENTS_KEY, {})
  )
  const [draft, setDraft] = useState('')
  const [title, setTitle] = useState('')
  const [targetRoles, setTargetRoles] = useState(['all'])
  const [showRoleSelector, setShowRoleSelector] = useState(false)
  const [showScheduler, setShowScheduler] = useState(false)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [apiOnline, setApiOnline] = useState(false)
  const [showToast, setShowToast] = useState(null)
  const [newAnnouncementAlert, setNewAnnouncementAlert] = useState(null)
  const [lastCheckedCount, setLastCheckedCount] = useState(0)
  const [expandedComments, setExpandedComments] = useState({})
  const [commentDrafts, setCommentDrafts] = useState({})

  // Listen for cross-tab messages
  useEffect(() => {
    if (!channel) return

    const handleMessage = (event) => {
      if (event.data.type === 'NEW_ANNOUNCEMENT') {
        const stored = readStoredValue(ANNOUNCEMENTS_KEY, [])
        setAnnouncements(stored)
        checkForNewAnnouncements(stored)
      }
      if (event.data.type === 'NEW_COMMENT') {
        const stored = readStoredValue(COMMENTS_KEY, {})
        setComments(stored)
      }
    }

    channel.addEventListener('message', handleMessage)
    return () => channel.removeEventListener('message', handleMessage)
  }, [currentUser, currentRole, isPrincipal])

  const checkForNewAnnouncements = (stored) => {
    if (!currentUser?.id) return
    
    const announcementsList = stored || readStoredValue(ANNOUNCEMENTS_KEY, [])
    if (announcementsList.length === 0) return

    const latest = announcementsList[0]
    const notifs = readStoredValue(NOTIFICATIONS_KEY, {})
    const hasRead = notifs[latest.id]?.readBy?.includes(currentUser.id)

    const isForUser = 
      latest.targetRoles?.includes('all') || 
      isPrincipal ||
      (currentRole && latest.targetRoles?.includes(currentRole.id))

    if (isForUser && !hasRead && latest.id !== lastCheckedCount) {
      const role = getRoleById(latest.authorRoleId)
      setNewAnnouncementAlert({
        title: latest.title,
        author: role?.name || 'Unknown',
        body: latest.body,
        id: latest.id,
      })
      setLastCheckedCount(latest.id)
      
      setTimeout(() => setNewAnnouncementAlert(null), 10000)
    }
  }

  // Initialize notifications
  useEffect(() => {
    const updatedNotifications = { ...notifications }
    announcements.forEach(a => {
      if (!updatedNotifications[a.id]) {
        updatedNotifications[a.id] = {
          readBy: [],
          readCount: 0,
        }
      }
    })
    setNotifications(updatedNotifications)
    writeStoredValue(NOTIFICATIONS_KEY, updatedNotifications)
  }, [announcements])

  // Load comments
  useEffect(() => {
    const storedComments = readStoredValue(COMMENTS_KEY, {})
    setComments(storedComments)
  }, [])

  // Check for new announcements - Polling every 1 second
  useEffect(() => {
    const checkNewAnnouncements = () => {
      const stored = readStoredValue(ANNOUNCEMENTS_KEY, [])
      
      if (stored.length > announcements.length || stored.length > 0) {
        if (stored.length > 0 && stored[0].id !== lastCheckedCount) {
          checkForNewAnnouncements(stored)
        }
        
        if (stored.length !== announcements.length) {
          setAnnouncements(stored)
        }
      }
    }

    const interval = setInterval(checkNewAnnouncements, 1000)
    return () => clearInterval(interval)
  }, [announcements, lastCheckedCount])

  // Check on mount and when tab becomes visible
  useEffect(() => {
    const stored = readStoredValue(ANNOUNCEMENTS_KEY, [])
    if (stored.length > 0) {
      checkForNewAnnouncements(stored)
    }

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const stored = readStoredValue(ANNOUNCEMENTS_KEY, [])
        if (stored.length > announcements.length) {
          setAnnouncements(stored)
          checkForNewAnnouncements(stored)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useEffect(() => {
    let mounted = true
    apiGet('/announcements')
      .then(({ announcements: apiAnnouncements }) => {
        if (!mounted) return
        setAnnouncements(apiAnnouncements)
        setApiOnline(true)
      })
      .catch(() => {
        if (mounted) setApiOnline(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  // Toggle role selection
  const toggleRole = (roleId) => {
    if (roleId === 'all') {
      setTargetRoles(['all'])
      return
    }

    setTargetRoles(prev => {
      const withoutAll = prev.filter(id => id !== 'all')
      if (withoutAll.includes(roleId)) {
        if (withoutAll.length === 1) {
          return ['all']
        }
        return withoutAll.filter(id => id !== roleId)
      } else {
        return [...withoutAll, roleId]
      }
    })
  }

  const isRoleSelected = (roleId) => {
    if (roleId === 'all') {
      return targetRoles.includes('all')
    }
    return targetRoles.includes(roleId)
  }

  const getTargetDisplay = () => {
    if (targetRoles.includes('all')) {
      return 'All Committees'
    }
    if (targetRoles.length === 0) {
      return 'Select recipients...'
    }
    if (targetRoles.length === 1) {
      const role = getRoleById(targetRoles[0])
      return role?.name || 'Unknown'
    }
    return `${targetRoles.length} committees selected`
  }

  const selectAll = () => {
    setTargetRoles(['all'])
  }

  const getSelectedRoleNames = () => {
    if (targetRoles.includes('all')) return []
    return targetRoles.map(id => getRoleById(id)?.name).filter(Boolean)
  }

  // Mark announcement as read
  const markAsRead = (announcementId) => {
    const userId = currentUser?.id
    if (!userId) return

    const updatedNotifications = { ...notifications }
    if (!updatedNotifications[announcementId]) {
      updatedNotifications[announcementId] = { readBy: [], readCount: 0 }
    }
    
    if (!updatedNotifications[announcementId].readBy.includes(userId)) {
      updatedNotifications[announcementId].readBy.push(userId)
      updatedNotifications[announcementId].readCount = updatedNotifications[announcementId].readBy.length
    }
    
    setNotifications(updatedNotifications)
    writeStoredValue(NOTIFICATIONS_KEY, updatedNotifications)

    setAnnouncements(prev =>
      prev.map(a =>
        a.id === announcementId
          ? { ...a, isRead: true }
          : a
      )
    )
  }

  // Check if announcement is read by current user
  const isReadByUser = (announcementId) => {
    const userId = currentUser?.id
    if (!userId) return false
    const notifs = readStoredValue(NOTIFICATIONS_KEY, {})
    return notifs[announcementId]?.readBy?.includes(userId) || false
  }

  // Get read count for announcement
  const getReadCount = (announcementId) => {
    const notifs = readStoredValue(NOTIFICATIONS_KEY, {})
    return notifs[announcementId]?.readCount || 0
  }

  // Get total recipients for announcement
  const getTotalRecipients = (targetRoles) => {
    if (targetRoles?.includes('all')) {
      return users.filter(u => u.status === 'active').length
    }
    return users.filter(u => 
      targetRoles?.includes(u.roleId) && u.status === 'active'
    ).length
  }

  // ============================================
  // COMMENT / FEEDBACK FUNCTIONS
  // ============================================

  // Add comment to an announcement
  const addComment = (announcementId) => {
    const commentText = commentDrafts[announcementId]?.trim()
    if (!commentText || !currentUser) return

    const newComment = {
      id: Date.now(),
      announcementId: announcementId,
      userId: currentUser.id,
      userName: currentUser.fullName,
      userAvatar: currentUser.avatarColor || '#2C5F42',
      userRoleId: currentUser.roleId,
      text: commentText,
      createdAt: new Date().toISOString(),
    }

    // Get existing comments
    const currentComments = readStoredValue(COMMENTS_KEY, {})
    const announcementComments = currentComments[announcementId] || []
    
    // Add new comment
    const updatedComments = {
      ...currentComments,
      [announcementId]: [newComment, ...announcementComments]
    }

    // Save to localStorage
    writeStoredValue(COMMENTS_KEY, updatedComments)
    setComments(updatedComments)
    
    // Clear draft
    setCommentDrafts(prev => ({ ...prev, [announcementId]: '' }))

    // Broadcast to other tabs
    if (channel) {
      try {
        channel.postMessage({ 
          type: 'NEW_COMMENT', 
          comment: newComment 
        })
      } catch (e) {}
    }

    // Show success
    setShowToast({
      type: 'success',
      message: 'Feedback added successfully!'
    })
    setTimeout(() => setShowToast(null), 2000)
  }

  // Get comments for an announcement
  const getComments = (announcementId) => {
    return comments[announcementId] || []
  }

  // Get comment count
  const getCommentCount = (announcementId) => {
    return getComments(announcementId).length
  }

  // Toggle comment section
  const toggleComments = (announcementId) => {
    setExpandedComments(prev => ({
      ...prev,
      [announcementId]: !prev[announcementId]
    }))
  }

  // Get user role name
  const getUserRole = (roleId) => {
    const role = getRoleById(roleId)
    return role?.name || 'Unknown'
  }

  // Post announcement
  const post = async () => {
    if (!title.trim() || !draft.trim() || targetRoles.length === 0) return
    
    const now = new Date()
    const announcementData = {
      title,
      body: draft,
      authorRoleId: currentRole?.id,
      targetRoles: targetRoles,
      date: now.toISOString().slice(0, 10),
      scheduledDate: scheduledDate || null,
      scheduledTime: scheduledTime || null,
      createdAt: now.toISOString(),
    }

    if (scheduledDate) {
      const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime || '00:00'}`)
      if (scheduledDateTime > now) {
        announcementData.scheduledDate = scheduledDate
        announcementData.scheduledTime = scheduledTime || '00:00'
        announcementData.status = 'scheduled'
      }
    }

    const newAnnouncement = {
      id: Date.now(),
      ...announcementData,
    }

    const currentAnnouncements = readStoredValue(ANNOUNCEMENTS_KEY, [])
    const updatedAnnouncements = [newAnnouncement, ...currentAnnouncements]
    writeStoredValue(ANNOUNCEMENTS_KEY, updatedAnnouncements)
    
    setAnnouncements(updatedAnnouncements)
    setLastCheckedCount(newAnnouncement.id)
    
    if (channel) {
      try {
        channel.postMessage({ 
          type: 'NEW_ANNOUNCEMENT', 
          announcement: newAnnouncement 
        })
      } catch (e) {}
    }
    
    setShowToast({
      type: 'success',
      message: scheduledDate ? 'Announcement scheduled successfully!' : 'Announcement sent successfully!'
    })
    setTimeout(() => setShowToast(null), 3000)
    
    resetForm()
  }

  const resetForm = () => {
    setTitle('')
    setDraft('')
    setTargetRoles(['all'])
    setScheduledDate('')
    setScheduledTime('')
    setShowScheduler(false)
  }

  const getRolesByCategory = () => {
    const grouped = {}
    ASSIGNABLE_ROLES.forEach(role => {
      if (!grouped[role.category]) {
        grouped[role.category] = []
      }
      grouped[role.category].push(role)
    })
    return grouped
  }

  const groupedRoles = getRolesByCategory()

  // Filter announcements for the current user
  const visibleAnnouncements = announcements.filter(a => {
    if (a.targetRoles?.includes('all')) return true
    if (isPrincipal) return true
    return a.targetRoles?.includes(currentRole?.id)
  })

  // Get unread count
  const getUnreadCount = () => {
    return visibleAnnouncements.filter(a => !isReadByUser(a.id)).length
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* New Announcement Alert */}
      {newAnnouncementAlert && (
        <div className="fixed top-20 right-4 z-50 max-w-sm w-full bg-white border-l-4 border-gold-400 rounded-md shadow-lift p-4 animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gold-50 text-gold-600 flex items-center justify-center shrink-0">
              <Icon name="megaphone" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gold-600 uppercase tracking-wide">New Announcement</p>
                <button 
                  onClick={() => setNewAnnouncementAlert(null)}
                  className="text-graphite/50 hover:text-graphite"
                >
                  <Icon name="x-circle" size={16} />
                </button>
              </div>
              <h4 className="font-display text-sm text-forest-900 mt-1">{newAnnouncementAlert.title}</h4>
              <p className="text-xs text-graphite">From: {newAnnouncementAlert.author}</p>
              <p className="text-sm text-ink mt-1 line-clamp-2">{newAnnouncementAlert.body}</p>
              <button 
                onClick={() => {
                  window.location.href = '/announcements'
                }}
                className="mt-2 text-xs font-medium text-forest-600 hover:text-forest-700"
              >
                View Announcement →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showToast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-lift flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${
          showToast.type === 'success' ? 'bg-forest-50 border border-forest-200 text-forest-800' : 'bg-terracotta-50 border border-terracotta-200 text-terracotta-800'
        }`}>
          <Icon name={showToast.type === 'success' ? 'check-circle' : 'alert-triangle'} size={18} />
          <span className="text-sm">{showToast.message}</span>
          <button onClick={() => setShowToast(null)} className="ml-2 text-graphite/50 hover:text-graphite">
            <Icon name="x-circle" size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl text-forest-900">Announcements</h2>
          {getUnreadCount() > 0 && (
            <Badge tone="gold" className="animate-pulse">
              {getUnreadCount()} new
            </Badge>
          )}
        </div>
        <p className="text-sm text-graphite mt-1">
          {isPrincipal 
            ? 'Send announcements to specific committees or everyone.'
            : 'Updates shared across committees.'}
        </p>
      </div>

      {/* Post Announcement Form */}
      <Card className="p-5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Announcement title"
          className="w-full mb-3 px-3.5 py-2.5 rounded-md border border-forest-100 focus:outline-none focus:ring-2 focus:ring-forest-400/40 font-medium"
        />
        
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Post as ${currentRole?.name || 'Principal'}...`}
          rows={3}
          className="w-full px-3.5 py-2.5 rounded-md border border-forest-100 focus:outline-none focus:ring-2 focus:ring-forest-400/40 resize-none"
        />

        {/* Schedule Option */}
        {isPrincipal && (
          <div className="mt-2">
            <button
              onClick={() => setShowScheduler(!showScheduler)}
              className="flex items-center gap-2 text-sm text-graphite hover:text-forest-600 transition-colors"
            >
              <Icon name="calendar-check" size={14} />
              {showScheduler ? 'Hide scheduling' : 'Schedule for later'}
            </button>

            {showScheduler && (
              <div className="mt-2 p-3 bg-sage/20 rounded-md border border-forest-100 flex items-center gap-3 flex-wrap">
                <div>
                  <label className="text-xs text-graphite block mb-1">Date</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="px-3 py-1.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>
                <div>
                  <label className="text-xs text-graphite block mb-1">Time</label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="px-3 py-1.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                  />
                </div>
                {scheduledDate && (
                  <Badge tone="gold" className="mt-2">
                    Scheduled for {scheduledDate} {scheduledTime}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        {/* Role Selector - Only for Principal */}
        {isPrincipal && (
          <div className="mt-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowRoleSelector(!showRoleSelector)}
                className="flex items-center gap-2 px-3 py-2 text-sm border border-forest-100 rounded-md hover:bg-sage/30 transition-colors"
              >
                <Icon name="users" size={14} />
                <span className="text-ink">Send to: <span className="font-medium text-forest-600">{getTargetDisplay()}</span></span>
                <Icon name="chevron-down" size={14} className={showRoleSelector ? 'rotate-180 transition-transform' : 'transition-transform'} />
              </button>
              
              {targetRoles.length > 0 && !targetRoles.includes('all') && (
                <Badge tone="gold" className="text-xs">
                  {targetRoles.length} selected
                </Badge>
              )}

              {!targetRoles.includes('all') && targetRoles.length > 0 && (
                <button
                  onClick={selectAll}
                  className="text-xs text-forest-600 hover:text-forest-700 font-medium"
                >
                  Send to all
                </button>
              )}
            </div>

            {!targetRoles.includes('all') && targetRoles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {getSelectedRoleNames().map(name => (
                  <Badge key={name} tone="neutral" className="text-xs">
                    {name}
                  </Badge>
                ))}
              </div>
            )}

            {showRoleSelector && (
              <div className="mt-2 p-3 border border-forest-100 rounded-md bg-white shadow-lift max-h-60 overflow-y-auto">
                <label className="flex items-center gap-2 p-2 hover:bg-sage/30 rounded-md cursor-pointer mb-2 border-b border-forest-100 pb-2">
                  <input
                    type="checkbox"
                    checked={targetRoles.includes('all')}
                    onChange={() => toggleRole('all')}
                    className="w-4 h-4 rounded border-forest-300 text-forest-600 focus:ring-forest-500"
                  />
                  <span className="text-sm font-medium text-forest-800">📢 All Committees</span>
                  <Badge tone="gold" className="ml-auto">Everyone</Badge>
                </label>
                
                {Object.entries(groupedRoles).map(([category, roles]) => (
                  <div key={category} className="mb-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-graphite px-2 py-1">
                      {category}
                    </p>
                    {roles.map((role) => (
                      <label key={role.id} className="flex items-center gap-2 p-2 hover:bg-sage/30 rounded-md cursor-pointer ml-2">
                        <input
                          type="checkbox"
                          checked={isRoleSelected(role.id)}
                          onChange={() => toggleRole(role.id)}
                          disabled={targetRoles.includes('all')}
                          className="w-4 h-4 rounded border-forest-300 text-forest-600 focus:ring-forest-500 disabled:opacity-50"
                        />
                        <Icon name={role.icon || 'shield'} size={14} className="text-forest-500" />
                        <span className="text-sm text-ink">{role.name}</span>
                        <span className="text-xs text-graphite ml-auto">
                          {isRoleSelected(role.id) ? '✓' : ''}
                        </span>
                      </label>
                    ))}
                  </div>
                ))}

                <div className="border-t border-forest-100 pt-2 mt-2 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setTargetRoles(['all'])
                      setShowRoleSelector(false)
                    }}
                    className="text-xs text-forest-600 hover:text-forest-700 font-medium px-2 py-1"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => {
                      setTargetRoles([])
                    }}
                    className="text-xs text-terracotta-500 hover:text-terracotta-600 font-medium px-2 py-1"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setShowRoleSelector(false)}
                    className="text-xs text-graphite hover:text-forest-700 font-medium px-2 py-1 bg-sage/30 rounded"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!isPrincipal && (
          <div className="mt-2 text-xs text-graphite flex items-center gap-1">
            <Icon name="users" size={12} />
            <span>Posting to: <span className="font-medium text-forest-600">All Committees</span></span>
          </div>
        )}

        <div className="flex justify-end mt-3">
          <Button 
            onClick={post} 
            icon={<Icon name={scheduledDate ? 'calendar-check' : 'megaphone'} size={15} />}
            disabled={!title.trim() || !draft.trim() || targetRoles.length === 0}
          >
            {scheduledDate ? 'Schedule Announcement' : 'Post Announcement'}
          </Button>
        </div>
      </Card>

      {/* Announcements List with Comments */}
      <div className="space-y-4">
        {visibleAnnouncements.length === 0 ? (
          <Card className="p-8 text-center">
            <Icon name="megaphone" size={32} className="text-forest-300 mx-auto mb-3" />
            <p className="text-graphite">No announcements for you yet.</p>
            <p className="text-sm text-graphite/60">Check back later for updates.</p>
          </Card>
        ) : (
          visibleAnnouncements.map((a) => {
            const role = getRoleById(a.authorRoleId)
            const isTargeted = a.targetRoles && !a.targetRoles.includes('all')
            const isRead = isReadByUser(a.id)
            const readCount = getReadCount(a.id)
            const totalRecipients = getTotalRecipients(a.targetRoles || ['all'])
            const isRecent = new Date(a.createdAt) > new Date(Date.now() - 60000)
            const commentCount = getCommentCount(a.id)
            const isExpanded = expandedComments[a.id] || false
            const announcementComments = getComments(a.id)

            return (
              <Card 
                key={a.id} 
                className={`p-5 hover:shadow-lift transition-shadow duration-200 ${
                  !isRead ? 'border-l-4 border-l-gold-400 bg-gold-50/30' : ''
                } ${isRecent && !isRead ? 'animate-pulse' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0">
                    <Icon name={role?.icon || 'megaphone'} size={17} />
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <h3 
                          className={`font-display text-[15px] cursor-pointer ${!isRead ? 'text-forest-900 font-semibold' : 'text-forest-700'}`}
                          onClick={() => markAsRead(a.id)}
                        >
                          {a.title}
                        </h3>
                        {!isRead && (
                          <Badge tone="gold" className="text-[10px] animate-pulse">
                            New
                          </Badge>
                        )}
                        {isRecent && !isRead && (
                          <Badge tone="gold" className="text-[10px] bg-gold-400/20">
                            Just now
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-graphite">{a.date}</span>
                        {a.scheduledDate && (
                          <Badge tone="neutral" className="text-[10px]">
                            <Icon name="calendar-check" size={10} />
                            Scheduled
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <p className="text-xs text-graphite">{role?.name || 'Unknown'}</p>
                      
                      {isTargeted && (
                        <Badge tone="gold" className="text-[10px]">
                          <span className="flex items-center gap-1">
                            <Icon name="users" size={10} />
                            Targeted
                          </span>
                        </Badge>
                      )}
                      
                      <Badge tone={readCount > 0 ? 'active' : 'neutral'} className="text-[10px]">
                        <span className="flex items-center gap-1">
                          <Icon name="check-circle" size={10} />
                          {readCount}/{totalRecipients} read
                        </span>
                      </Badge>

                      {/* Comment Count */}
                      <Badge tone={commentCount > 0 ? 'gold' : 'neutral'} className="text-[10px]">
                        <span className="flex items-center gap-1">
                          <Icon name="message-circle" size={10} />
                          {commentCount} feedback{commentCount !== 1 ? 's' : ''}
                        </span>
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-ink leading-relaxed">{a.body}</p>

                    {/* Feedback / Comment Section */}
                    <div className="mt-3 pt-3 border-t border-forest-100">
                      <button
                        onClick={() => toggleComments(a.id)}
                        className="flex items-center gap-1.5 text-xs text-forest-600 hover:text-forest-700 font-medium transition-colors"
                      >
                        <Icon name="message-circle" size={14} />
                        {isExpanded ? 'Hide feedback' : `${commentCount} feedback${commentCount !== 1 ? 's' : ''}`}
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-3">
                          {/* Comment Input */}
                          <div className="flex gap-2">
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold shrink-0"
                              style={{ backgroundColor: currentUser?.avatarColor || '#2C5F42' }}
                            >
                              {currentUser?.fullName?.[0] || '?'}
                            </div>
                            <div className="flex-1">
                              <textarea
                                value={commentDrafts[a.id] || ''}
                                onChange={(e) => setCommentDrafts(prev => ({ ...prev, [a.id]: e.target.value }))}
                                placeholder={`Add feedback as ${currentRole?.name}...`}
                                rows={2}
                                className="w-full px-3 py-2 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40 resize-none"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    addComment(a.id)
                                  }
                                }}
                              />
                              <div className="flex justify-end mt-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => addComment(a.id)}
                                  disabled={!commentDrafts[a.id]?.trim()}
                                  className="text-xs"
                                >
                                  <Icon name="send" size={12} className="mr-1" />
                                  Send Feedback
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Comments List */}
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {announcementComments.length === 0 ? (
                              <p className="text-xs text-graphite/60 text-center py-2">No feedback yet. Be the first!</p>
                            ) : (
                              announcementComments.map((c) => {
                                const userRole = getUserRole(c.userRoleId)
                                const isAuthor = c.userId === currentUser?.id
                                const isPrincipalUser = currentUser?.roleId === 'principal'
                                
                                return (
                                  <div key={c.id} className={`flex items-start gap-2 p-2 rounded-md ${isAuthor ? 'bg-forest-50/50' : 'hover:bg-sage/20'}`}>
                                    <div
                                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-semibold shrink-0"
                                      style={{ backgroundColor: c.userAvatar || '#2C5F42' }}
                                    >
                                      {c.userName?.[0] || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-medium text-forest-900">{c.userName}</span>
                                        <span className="text-[10px] text-graphite/60">{userRole}</span>
                                        {isAuthor && (
                                          <Badge tone="gold" className="text-[8px] py-0 px-1.5">
                                            You
                                          </Badge>
                                        )}
                                        {isPrincipalUser && !isAuthor && (
                                          <Badge tone="gold" className="text-[8px] py-0 px-1.5">
                                            Principal
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-ink mt-0.5">{c.text}</p>
                                      <p className="text-[10px] text-graphite/60 mt-0.5">
                                        {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                      </p>
                                    </div>
                                  </div>
                                )
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}