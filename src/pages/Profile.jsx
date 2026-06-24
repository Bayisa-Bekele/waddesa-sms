// src/pages/Profile.jsx
import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { getRoleById } from '../data/roles'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import { Input } from '../components/ui/Input'

// Pre-defined avatar color palette
const AVATAR_COLORS = [
  '#1F4D3D', '#4D7F5E', '#C99A3D', '#B6452C', '#D8B158', 
  '#2C5F42', '#5C5C58', '#8B4513', '#2F4F4F', '#8B008B',
  '#4169E1', '#DC143C', '#228B22', '#FF8C00', '#6A5ACD'
]

export default function Profile() {
  const { currentUser, currentRole, users, updateUser } = useAuth()
  const isPrincipal = currentUser?.roleId === 'principal'
  const [isEditing, setIsEditing] = useState(false)
  const [showToast, setShowToast] = useState(null)
  const fileInputRef = useRef(null)
  
  // Edit form states
  const [editForm, setEditForm] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    username: currentUser?.username || '',
    password: '',
    confirmPassword: '',
    avatarColor: currentUser?.avatarColor || '#2C5F42',
    avatarFile: null,
  })

  // Preview avatar URL
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatarColor || '#2C5F42')

  if (!currentUser || !currentRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-graphite">Loading profile...</p>
      </div>
    )
  }

  // Handle edit form change
  const handleEditChange = (field) => (e) => {
    setEditForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  // Handle avatar color change
  const handleColorChange = (color) => {
    setEditForm(prev => ({ ...prev, avatarColor: color }))
    setAvatarPreview(color)
  }

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setShowToast({ type: 'error', message: 'Please select an image file.' })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setShowToast({ type: 'error', message: 'Image must be less than 5MB.' })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    // Convert to base64 for preview
    const reader = new FileReader()
    reader.onload = (event) => {
      setAvatarPreview(event.target.result)
      setEditForm(prev => ({ ...prev, avatarFile: event.target.result }))
    }
    reader.readAsDataURL(file)
  }

  // Remove uploaded photo
  const removePhoto = () => {
    setAvatarPreview(currentUser?.avatarColor || '#2C5F42')
    setEditForm(prev => ({ ...prev, avatarFile: null }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Save profile changes
  const saveProfile = async () => {
    // Validate
    if (!editForm.fullName.trim()) {
      setShowToast({ type: 'error', message: 'Full name is required.' })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    if (editForm.password && editForm.password.length < 6) {
      setShowToast({ type: 'error', message: 'Password must be at least 6 characters.' })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    if (editForm.password && editForm.password !== editForm.confirmPassword) {
      setShowToast({ type: 'error', message: 'Passwords do not match.' })
      setTimeout(() => setShowToast(null), 3000)
      return
    }

    // Prepare update data
    const updatedData = {
      fullName: editForm.fullName.trim(),
      email: editForm.email.trim(),
      avatarColor: editForm.avatarColor,
    }

    // If there's a new avatar image
    if (editForm.avatarFile) {
      updatedData.avatarImage = editForm.avatarFile
    }

    if (editForm.password) {
      updatedData.password = editForm.password
    }

    // Update user
    const result = await updateUser(currentUser.id, updatedData)
    
    if (result?.success) {
      setIsEditing(false)
      setShowToast({ type: 'success', message: 'Profile updated successfully!' })
      setTimeout(() => setShowToast(null), 3000)
    } else if (result?.error) {
      setShowToast({ type: 'error', message: result.error })
      setTimeout(() => setShowToast(null), 3000)
    }
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditForm({
      fullName: currentUser?.fullName || '',
      email: currentUser?.email || '',
      username: currentUser?.username || '',
      password: '',
      confirmPassword: '',
      avatarColor: currentUser?.avatarColor || '#2C5F42',
      avatarFile: null,
    })
    setAvatarPreview(currentUser?.avatarColor || '#2C5F42')
    setIsEditing(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Get user role color
  const getRoleColor = (roleId) => {
    const colors = {
      principal: 'bg-gold-500',
      'vice-principal': 'bg-blue-500',
      'school-coordinator': 'bg-green-500',
      'teachers-association': 'bg-purple-500',
      'department-heads': 'bg-indigo-500',
      'girls-club': 'bg-pink-500',
      'student-council': 'bg-orange-500',
      'mini-media-club': 'bg-red-500',
      'environmental-club': 'bg-emerald-500',
      'weekly-class-monitor': 'bg-teal-500',
      'science-tech-club': 'bg-cyan-500',
      'anti-corruption-club': 'bg-rose-500',
      'know-your-community': 'bg-amber-500',
      'reading-club': 'bg-violet-500',
      'sports-club': 'bg-lime-500',
      'school-security': 'bg-gray-500',
      'finance-officer': 'bg-yellow-500',
    }
    return colors[roleId] || 'bg-forest-500'
  }

  return (
    <div className="space-y-6 max-w-2xl">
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
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl text-forest-900">My Profile</h2>
            <p className="text-sm text-graphite mt-1">Your account and role details.</p>
          </div>
          {!isEditing && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsEditing(true)}
              icon={<Icon name="edit" size={14} />}
            >
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <Card className="p-6">
        <div className="flex items-center gap-6 mb-6">
          {/* Avatar - Clickable for upload */}
          <div className="relative group">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-semibold font-display shrink-0 transition-all duration-300"
              style={{ 
                backgroundColor: typeof avatarPreview === 'string' && avatarPreview.startsWith('data:') 
                  ? 'transparent' 
                  : avatarPreview || '#2C5F42',
                backgroundImage: typeof avatarPreview === 'string' && avatarPreview.startsWith('data:') 
                  ? `url(${avatarPreview})` 
                  : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              {!avatarPreview?.startsWith('data:') && (currentUser?.fullName?.[0] || '?')}
            </div>
            {isEditing && (
              <>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium"
                >
                  <div className="text-center">
                    <Icon name="camera" size={20} className="mx-auto" />
                    <span className="block mt-1">Change Photo</span>
                  </div>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                {editForm.avatarFile && (
                  <button
                    onClick={removePhoto}
                    className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-terracotta-500 text-white flex items-center justify-center hover:bg-terracotta-600 transition-colors"
                  >
                    <Icon name="x-circle" size={14} />
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex-1">
            {isEditing ? (
              <Input
                id="fullName"
                label="Full Name"
                value={editForm.fullName}
                onChange={handleEditChange('fullName')}
                className="max-w-xs"
              />
            ) : (
              <>
                <h3 className="font-display text-xl text-forest-900">{currentUser?.fullName}</h3>
                <p className="text-sm text-graphite">{currentUser?.email}</p>
              </>
            )}
            <Badge tone={currentUser?.status === 'active' ? 'active' : 'suspended'} className="mt-2">
              {currentUser?.status}
            </Badge>
          </div>
        </div>

        {/* Avatar Color Picker - Only when editing */}
        {isEditing && (
          <div className="mb-4 p-3 bg-sage/20 rounded-md border border-forest-100">
            <p className="text-xs font-medium text-graphite mb-2">Avatar Color</p>
            <div className="flex gap-2 flex-wrap">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => handleColorChange(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    editForm.avatarColor === color 
                      ? 'border-forest-600 scale-110' 
                      : 'border-transparent hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
        )}

        {/* User Details */}
        {isEditing ? (
          <div className="space-y-3 pt-5 border-t border-forest-100">
            <Input
              id="email"
              label="Email"
              type="email"
              value={editForm.email}
              onChange={handleEditChange('email')}
            />
            <Input
              id="username"
              label="Username"
              value={editForm.username}
              onChange={handleEditChange('username')}
              disabled
              className="bg-sage/30 cursor-not-allowed"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="password"
                label="New Password (optional)"
                type="password"
                value={editForm.password}
                onChange={handleEditChange('password')}
                placeholder="Leave blank to keep current"
              />
              <Input
                id="confirmPassword"
                label="Confirm Password"
                type="password"
                value={editForm.confirmPassword}
                onChange={handleEditChange('confirmPassword')}
                placeholder="Confirm new password"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={saveProfile} icon={<Icon name="check-circle" size={14} />}>
                Save Changes
              </Button>
              <Button variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 pt-5 border-t border-forest-100">
            <div>
              <p className="text-xs font-medium text-graphite uppercase tracking-wide mb-1">Username</p>
              <p className="text-sm text-ink font-mono">@{currentUser?.username}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-graphite uppercase tracking-wide mb-1">Member since</p>
              <p className="text-sm text-ink">{currentUser?.createdAt}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-graphite uppercase tracking-wide mb-1">Role</p>
              <p className="text-sm text-ink">{currentRole?.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-graphite uppercase tracking-wide mb-1">Status</p>
              <Badge tone={currentUser?.status === 'active' ? 'active' : 'suspended'}>
                {currentUser?.status}
              </Badge>
            </div>
          </div>
        )}
      </Card>

      {/* Role Details Card */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-md ${getRoleColor(currentRole?.id)} text-white flex items-center justify-center`}>
            <Icon name={currentRole?.icon || 'shield'} size={19} />
          </div>
          <div>
            <h3 className="font-display text-lg text-forest-900">{currentRole?.name}</h3>
            <p className="text-xs text-graphite">{currentRole?.category}</p>
          </div>
        </div>
        <p className="text-sm text-graphite mb-4">{currentRole?.summary}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-graphite mb-2">
          Your Responsibilities
        </p>
        <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {currentRole?.responsibilities?.map((r, i) => (
            <li key={i} className="text-sm text-ink flex items-start gap-2">
              <Icon name="check-circle" size={14} className="text-forest-500 mt-0.5 shrink-0" />
              {r}
            </li>
          ))}
        </ul>
      </Card>

      {/* Principal - View All Users */}
      {isPrincipal && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-forest-900">All Users</h3>
            <Badge tone="gold">{users.length} accounts</Badge>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {users.map((user) => {
              const userRole = getRoleById(user.roleId)
              const isYou = user.id === currentUser?.id
              
              return (
                <div 
                  key={user.id} 
                  className={`flex items-center gap-3 p-3 rounded-md hover:bg-sage/30 transition-colors ${isYou ? 'bg-gold-50/50 border border-gold-200' : ''}`}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                    style={{ 
                      backgroundColor: user.avatarColor || '#2C5F42',
                      backgroundImage: user.avatarImage ? `url(${user.avatarImage})` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {!user.avatarImage && (user.fullName?.[0] || '?')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-forest-900 truncate">{user.fullName}</p>
                      {isYou && <Badge tone="gold" className="text-[8px] py-0 px-1.5">You</Badge>}
                    </div>
                    <p className="text-xs text-graphite truncate">{userRole?.name || 'Unknown'} • @{user.username}</p>
                  </div>
                  <Badge tone={user.status === 'active' ? 'active' : 'suspended'}>
                    {user.status}
                  </Badge>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}