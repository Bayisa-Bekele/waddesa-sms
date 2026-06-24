// src/pages/Reports.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getRoleById, ROLES } from '../data/roles'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Badge from '../components/ui/Badge'
import { readStoredValue, writeStoredValue } from '../utils/storage'

const REPORTS_KEY = 'sms_reports'

const REPORT_STATUS = {
  PENDING: 'pending',
  IN_REVIEW: 'in-review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  NEEDS_REVISION: 'needs-revision',
}

const STATUS_CONFIG = {
  [REPORT_STATUS.PENDING]: {
    label: 'Pending',
    color: 'neutral',
    icon: 'clock',
  },
  [REPORT_STATUS.IN_REVIEW]: {
    label: 'In Review',
    color: 'gold',
    icon: 'eye',
  },
  [REPORT_STATUS.APPROVED]: {
    label: 'Approved ✓',
    color: 'active',
    icon: 'check-circle',
  },
  [REPORT_STATUS.REJECTED]: {
    label: 'Rejected ✗',
    color: 'suspended',
    icon: 'x-circle',
  },
  [REPORT_STATUS.NEEDS_REVISION]: {
    label: 'Needs Revision',
    color: 'gold',
    icon: 'edit',
  },
}

export default function Reports() {
  const { currentUser, currentRole, users } = useAuth()
  const isPrincipal = currentUser?.roleId === 'principal'
  const [reports, setReports] = useState(() => readStoredValue(REPORTS_KEY, []))
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [showToast, setShowToast] = useState(null)

  // Form states
  const [formTitle, setFormTitle] = useState('')
  const [formCategory, setFormCategory] = useState('general')
  const [formDescription, setFormDescription] = useState('')
  const [formPriority, setFormPriority] = useState('medium')
  const [feedbackText, setFeedbackText] = useState('')

  const categories = [
    { id: 'general', label: 'General Report', icon: 'file-text' },
    { id: 'academic', label: 'Academic Report', icon: 'book-open' },
    { id: 'financial', label: 'Financial Report', icon: 'wallet' },
    { id: 'security', label: 'Security Report', icon: 'shield' },
    { id: 'facilities', label: 'Facilities Report', icon: 'building' },
    { id: 'staff', label: 'Staff Report', icon: 'users' },
    { id: 'student', label: 'Student Report', icon: 'graduation-cap' },
    { id: 'other', label: 'Other', icon: 'file-text' },
  ]

  const priorities = [
    { id: 'low', label: 'Low', color: 'neutral' },
    { id: 'medium', label: 'Medium', color: 'gold' },
    { id: 'high', label: 'High', color: 'terracotta' },
    { id: 'urgent', label: 'Urgent', color: 'terracotta' },
  ]

  // Load reports
  useEffect(() => {
    const stored = readStoredValue(REPORTS_KEY, [])
    setReports(stored)
  }, [])

  // Submit a new report
  const submitReport = () => {
    if (!formTitle.trim() || !formDescription.trim()) {
      setShowToast({
        type: 'error',
        message: 'Please fill in all required fields.'
      })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    const newReport = {
      id: Date.now(),
      title: formTitle.trim(),
      category: formCategory,
      description: formDescription.trim(),
      priority: formPriority,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRoleId: currentUser.roleId,
      authorAvatar: currentUser.avatarColor || '#2C5F42',
      status: REPORT_STATUS.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      feedback: [],
      readBy: [currentUser.id],
    }

    const updatedReports = [newReport, ...reports]
    setReports(updatedReports)
    writeStoredValue(REPORTS_KEY, updatedReports)

    // Reset form
    setFormTitle('')
    setFormCategory('general')
    setFormDescription('')
    setFormPriority('medium')
    setShowCreateModal(false)

    setShowToast({
      type: 'success',
      message: 'Report submitted successfully! Principal will review it.'
    })
    setTimeout(() => setShowToast(null), 3000)
  }

  // ============================================
  // PRINCIPAL FEEDBACK FUNCTIONS
  // ============================================

  // Add feedback to a report (Principal only)
  const addFeedback = () => {
    if (!feedbackText.trim()) {
      setShowToast({
        type: 'error',
        message: 'Please enter feedback text.'
      })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    const updatedReports = reports.map(r => {
      if (r.id === selectedReport.id) {
        return {
          ...r,
          feedback: [
            ...r.feedback,
            {
              id: Date.now(),
              authorId: currentUser.id,
              authorName: currentUser.fullName,
              authorRoleId: currentUser.roleId,
              text: feedbackText.trim(),
              createdAt: new Date().toISOString(),
            }
          ],
          status: REPORT_STATUS.IN_REVIEW,
          updatedAt: new Date().toISOString(),
        }
      }
      return r
    })

    setReports(updatedReports)
    writeStoredValue(REPORTS_KEY, updatedReports)

    const updated = updatedReports.find(r => r.id === selectedReport.id)
    setSelectedReport(updated)

    setFeedbackText('')
    setShowFeedbackModal(false)

    setShowToast({
      type: 'success',
      message: 'Feedback added successfully!'
    })
    setTimeout(() => setShowToast(null), 3000)
  }

  // Update report status (Principal only)
  const updateStatus = (reportId, newStatus) => {
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          status: newStatus,
          updatedAt: new Date().toISOString(),
        }
      }
      return r
    })

    setReports(updatedReports)
    writeStoredValue(REPORTS_KEY, updatedReports)

    if (selectedReport && selectedReport.id === reportId) {
      const updated = updatedReports.find(r => r.id === reportId)
      setSelectedReport(updated)
    }

    setShowToast({
      type: 'success',
      message: `Report status updated to ${STATUS_CONFIG[newStatus].label}`
    })
    setTimeout(() => setShowToast(null), 3000)
  }

  // Mark report as read
  const markAsRead = (reportId) => {
    const userId = currentUser?.id
    if (!userId) return

    const updatedReports = reports.map(r => {
      if (r.id === reportId && !r.readBy?.includes(userId)) {
        return {
          ...r,
          readBy: [...(r.readBy || []), userId],
        }
      }
      return r
    })

    setReports(updatedReports)
    writeStoredValue(REPORTS_KEY, updatedReports)
  }

  // Get user role name
  const getUserRole = (roleId) => {
    const role = getRoleById(roleId)
    return role?.name || 'Unknown'
  }

  // Get category icon
  const getCategoryIcon = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId)
    return cat?.icon || 'file-text'
  }

  // Get category label
  const getCategoryLabel = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId)
    return cat?.label || 'General'
  }

  // Get priority config
  const getPriorityConfig = (priorityId) => {
    const p = priorities.find(p => p.id === priorityId)
    return p || priorities[1]
  }

  // Get status config
  const getStatusConfig = (statusId) => {
    return STATUS_CONFIG[statusId] || STATUS_CONFIG[REPORT_STATUS.PENDING]
  }

  // Filter reports based on user role
  const visibleReports = reports.filter(r => {
    if (isPrincipal) return true
    return r.authorId === currentUser?.id
  })

  // Get unread count for current user
  const getUnreadCount = () => {
    const userId = currentUser?.id
    if (!userId) return 0
    return visibleReports.filter(r => !r.readBy?.includes(userId)).length
  }

  // Get status counts for Principal dashboard
  const getStatusCounts = () => {
    if (!isPrincipal) return {}
    const counts = {}
    Object.values(REPORT_STATUS).forEach(status => {
      counts[status] = reports.filter(r => r.status === status).length
    })
    return counts
  }

  const statusCounts = getStatusCounts()

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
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
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl text-forest-900">Reports</h2>
            {getUnreadCount() > 0 && (
              <Badge tone="gold" className="animate-pulse">
                {getUnreadCount()} new
              </Badge>
            )}
          </div>
          <p className="text-sm text-graphite mt-1">
            {isPrincipal 
              ? 'Review and manage reports submitted by all committee members.'
              : 'Submit reports to the Principal for review and feedback.'}
          </p>
        </div>
        {!isPrincipal && (
          <Button 
            onClick={() => setShowCreateModal(true)} 
            icon={<Icon name="plus" size={16} />}
          >
            Submit Report
          </Button>
        )}
      </div>

      {/* Status Summary - Principal Only */}
      {isPrincipal && reports.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <Card className="p-3 text-center">
            <p className="text-2xl font-display text-forest-900">{reports.length}</p>
            <p className="text-xs text-graphite">Total Reports</p>
          </Card>
          <Card className="p-3 text-center border-l-4 border-l-gold-400">
            <p className="text-2xl font-display text-gold-600">{statusCounts[REPORT_STATUS.PENDING] || 0}</p>
            <p className="text-xs text-graphite">Pending</p>
          </Card>
          <Card className="p-3 text-center border-l-4 border-l-gold-400">
            <p className="text-2xl font-display text-gold-600">{statusCounts[REPORT_STATUS.IN_REVIEW] || 0}</p>
            <p className="text-xs text-graphite">In Review</p>
          </Card>
          <Card className="p-3 text-center border-l-4 border-l-forest-400">
            <p className="text-2xl font-display text-forest-600">{statusCounts[REPORT_STATUS.APPROVED] || 0}</p>
            <p className="text-xs text-graphite">Approved</p>
          </Card>
          <Card className="p-3 text-center border-l-4 border-l-terracotta-400">
            <p className="text-2xl font-display text-terracotta-600">{statusCounts[REPORT_STATUS.REJECTED] || 0}</p>
            <p className="text-xs text-graphite">Rejected</p>
          </Card>
        </div>
      )}

      {/* Reports List */}
      <div className="space-y-4">
        {visibleReports.length === 0 ? (
          <Card className="p-8 text-center">
            <Icon name="file-text" size={32} className="text-forest-300 mx-auto mb-3" />
            <p className="text-graphite">No reports found.</p>
            <p className="text-sm text-graphite/60">
              {isPrincipal 
                ? 'Wait for committee members to submit reports.'
                : 'Submit a report to the Principal for review.'}
            </p>
          </Card>
        ) : (
          visibleReports.map((report) => {
            const statusConfig = getStatusConfig(report.status)
            const priorityConfig = getPriorityConfig(report.priority)
            const isRead = report.readBy?.includes(currentUser?.id)
            const isAuthor = report.authorId === currentUser?.id
            const isPrincipalUser = isPrincipal

            return (
              <Card 
                key={report.id} 
                className={`p-5 hover:shadow-lift transition-shadow duration-200 cursor-pointer ${
                  !isRead ? 'border-l-4 border-l-gold-400 bg-gold-50/30' : ''
                }`}
                onClick={() => {
                  markAsRead(report.id)
                  setSelectedReport(report)
                }}
              >
                <div className="flex items-start gap-3">
                  {/* Author Avatar */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                    style={{ backgroundColor: report.authorAvatar || '#2C5F42' }}
                  >
                    {report.authorName?.[0] || '?'}
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-display text-[15px] ${!isRead ? 'text-forest-900 font-semibold' : 'text-forest-700'}`}>
                          {report.title}
                        </h3>
                        {!isRead && (
                          <Badge tone="gold" className="text-[10px] animate-pulse">
                            New
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-graphite">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <p className="text-xs text-graphite">
                        {report.authorName} • {getUserRole(report.authorRoleId)}
                      </p>
                      
                      {/* Category Badge */}
                      <Badge tone="neutral" className="text-[10px]">
                        <span className="flex items-center gap-1">
                          <Icon name={getCategoryIcon(report.category)} size={10} />
                          {getCategoryLabel(report.category)}
                        </span>
                      </Badge>

                      {/* Priority Badge */}
                      <Badge tone={priorityConfig.color} className="text-[10px]">
                        {priorityConfig.label}
                      </Badge>

                      {/* Status Badge */}
                      <Badge tone={statusConfig.color} className="text-[10px]">
                        <span className="flex items-center gap-1">
                          <Icon name={statusConfig.icon} size={10} />
                          {statusConfig.label}
                        </span>
                      </Badge>

                      {/* Feedback Count */}
                      {report.feedback && report.feedback.length > 0 && (
                        <Badge tone="gold" className="text-[10px]">
                          <span className="flex items-center gap-1">
                            <Icon name="message-circle" size={10} />
                            {report.feedback.length} feedback
                          </span>
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-ink leading-relaxed line-clamp-2">{report.description}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-1 shrink-0">
                    {/* Principal can add feedback - 💬 button */}
                    {isPrincipalUser && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedReport(report)
                          setShowFeedbackModal(true)
                        }}
                        className="p-1.5 rounded-md hover:bg-sage text-forest-600 transition-colors"
                        title="Add Feedback"
                      >
                        <Icon name="message-circle" size={16} />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedReport(report)
                      }}
                      className="p-1.5 rounded-md hover:bg-sage text-graphite transition-colors"
                      title="View Details"
                    >
                      <Icon name="arrow-right" size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>

      {/* ============================================
          CREATE REPORT MODAL
          ============================================ */}
      {showCreateModal && (
        <div 
          className="fixed inset-0 bg-forest-900/40 z-50 flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <Card 
            className="max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-xl text-forest-900">Submit Report</h3>
                <p className="text-xs text-graphite mt-0.5">Send a report to the Principal</p>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="text-graphite hover:text-forest-700 transition-colors p-1"
              >
                <Icon name="x-circle" size={22} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="text-sm font-medium text-forest-800 block mb-1">Report Title *</label>
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Enter report title"
                  className="w-full px-3.5 py-2.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-sm font-medium text-forest-800 block mb-1">Category *</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="text-sm font-medium text-forest-800 block mb-1">Priority *</label>
                <select
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40"
                >
                  {priorities.map(p => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-forest-800 block mb-1">Description *</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe your report in detail..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1" 
                  onClick={submitReport}
                  icon={<Icon name="send" size={16} />}
                >
                  Submit Report
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ============================================
          PRINCIPAL FEEDBACK MODAL
          ============================================ */}
      {showFeedbackModal && selectedReport && (
        <div 
          className="fixed inset-0 bg-forest-900/40 z-50 flex items-center justify-center p-4"
          onClick={() => setShowFeedbackModal(false)}
        >
          <Card 
            className="max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-xl text-forest-900">Report Feedback</h3>
                <p className="text-xs text-graphite mt-0.5">{selectedReport.title}</p>
              </div>
              <button 
                onClick={() => setShowFeedbackModal(false)} 
                className="text-graphite hover:text-forest-700 transition-colors p-1"
              >
                <Icon name="x-circle" size={22} />
              </button>
            </div>

            {/* Report Details */}
            <div className="mb-4 p-3 bg-sage/30 rounded-md">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-graphite">From:</span>
                <span className="text-sm text-forest-900">{selectedReport.authorName}</span>
                <span className="text-xs text-graphite">({getUserRole(selectedReport.authorRoleId)})</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="neutral" className="text-[10px]">
                  {getCategoryLabel(selectedReport.category)}
                </Badge>
                <Badge tone={getPriorityConfig(selectedReport.priority).color} className="text-[10px]">
                  {getPriorityConfig(selectedReport.priority).label}
                </Badge>
                <Badge tone={getStatusConfig(selectedReport.status).color} className="text-[10px]">
                  {getStatusConfig(selectedReport.status).label}
                </Badge>
              </div>
              <p className="text-sm text-ink mt-2">{selectedReport.description}</p>
            </div>

            {/* Existing Feedback */}
            {selectedReport.feedback && selectedReport.feedback.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-graphite mb-2">Previous Feedback</p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {selectedReport.feedback.map((f, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-forest-50/50 rounded-md">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-semibold shrink-0"
                        style={{ backgroundColor: '#2C5F42' }}
                      >
                        {f.authorName?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-medium text-forest-900">{f.authorName}</span>
                          <Badge tone="gold" className="text-[8px] py-0 px-1.5">
                            Principal
                          </Badge>
                        </div>
                        <p className="text-sm text-ink">{f.text}</p>
                        <p className="text-[10px] text-graphite/60">
                          {new Date(f.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Update - Principal Only */}
            <div className="mb-4">
              <label className="text-sm font-medium text-forest-800 block mb-1">Update Status</label>
              <div className="flex gap-2 flex-wrap">
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => updateStatus(selectedReport.id, key)}
                    className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                      selectedReport.status === key
                        ? `bg-forest-600 text-white`
                        : `bg-white border border-forest-100 text-graphite hover:bg-sage/50`
                    }`}
                  >
                    {config.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Feedback - Principal Only */}
            <div>
              <label className="text-sm font-medium text-forest-800 block mb-1">Add Feedback</label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Enter your feedback for this report..."
                rows={3}
                className="w-full px-3.5 py-2.5 text-sm border border-forest-100 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-400/40 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setShowFeedbackModal(false)}
              >
                Close
              </Button>
              <Button 
                className="flex-1" 
                onClick={addFeedback}
                icon={<Icon name="send" size={16} />}
                disabled={!feedbackText.trim()}
              >
                Send Feedback
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* ============================================
          REPORT DETAIL VIEW
          ============================================ */}
      {selectedReport && !showFeedbackModal && !showCreateModal && (
        <div 
          className="fixed inset-0 bg-forest-900/40 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedReport(null)}
        >
          <Card 
            className="max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-xl text-forest-900">{selectedReport.title}</h3>
                <p className="text-xs text-graphite mt-0.5">
                  Submitted by {selectedReport.authorName} • {getUserRole(selectedReport.authorRoleId)}
                </p>
              </div>
              <button 
                onClick={() => setSelectedReport(null)} 
                className="text-graphite hover:text-forest-700 transition-colors p-1"
              >
                <Icon name="x-circle" size={22} />
              </button>
            </div>

            {/* Report Details */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="neutral" className="text-xs">
                  {getCategoryLabel(selectedReport.category)}
                </Badge>
                <Badge tone={getPriorityConfig(selectedReport.priority).color} className="text-xs">
                  {getPriorityConfig(selectedReport.priority).label} Priority
                </Badge>
                <Badge tone={getStatusConfig(selectedReport.status).color} className="text-xs">
                  {getStatusConfig(selectedReport.status).label}
                </Badge>
              </div>

              <div>
                <p className="text-xs text-graphite mb-1">Description</p>
                <p className="text-sm text-ink leading-relaxed">{selectedReport.description}</p>
              </div>

              <div className="flex items-center gap-4 text-xs text-graphite">
                <span>Submitted: {new Date(selectedReport.createdAt).toLocaleString()}</span>
                {selectedReport.updatedAt && selectedReport.updatedAt !== selectedReport.createdAt && (
                  <span>Updated: {new Date(selectedReport.updatedAt).toLocaleString()}</span>
                )}
              </div>
            </div>

            {/* Feedback Section */}
            {selectedReport.feedback && selectedReport.feedback.length > 0 && (
              <div className="border-t border-forest-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-graphite mb-2">
                  Feedback ({selectedReport.feedback.length})
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedReport.feedback.map((f, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-forest-50/50 rounded-md">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-semibold shrink-0"
                        style={{ backgroundColor: '#2C5F42' }}
                      >
                        {f.authorName?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-forest-900">{f.authorName}</span>
                          <Badge tone="gold" className="text-[8px] py-0 px-1.5">Principal</Badge>
                        </div>
                        <p className="text-sm text-ink">{f.text}</p>
                        <p className="text-[10px] text-graphite/60">
                          {new Date(f.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              {isPrincipal && (
                <Button 
                  className="flex-1" 
                  onClick={() => setShowFeedbackModal(true)}
                  icon={<Icon name="message-circle" size={16} />}
                >
                  Add Feedback
                </Button>
              )}
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setSelectedReport(null)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}