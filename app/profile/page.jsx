'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/AuthProvider.jsx'
import { 
  FiUser, 
  FiMail, 
  FiCalendar,
  FiEdit2,
  FiSave,
  FiX,
  FiActivity,
  FiLock,
  FiDownload,
  FiTrash2,
  FiClock,
  FiTarget
} from 'react-icons/fi'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, loading: authLoading, updateProfile } = useAuth()
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  })
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalDuration: 0,
    caloriesBurned: 0,
    currentStreak: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || ''
      })
      fetchUserStats()
      setLoading(false)
    } else if (!authLoading) {
      setLoading(false)
    }
  }, [user, authLoading])

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/dashboard/stats', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Fetch stats error:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const result = await updateProfile(formData)
      
      if (result.success) {
        setEditMode(false)
        toast.success('Profile updated successfully!')
      } else {
        toast.error(result.error || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Update error:', error)
      toast.error('Network error. Please try again.')
    }
  }

  const handleChangePassword = () => {
    toast.success('Change password feature coming soon!')
  }

  const handleExportData = () => {
    toast.success('Export data feature coming soon!')
  }

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      toast.error('Account deletion feature coming soon!')
    }
  }

  if (loading || authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Profile not found</h2>
        <p className="text-gray-600 dark:text-gray-400">Please log in to view your profile</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profile</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your account and preferences</p>
        </div>
        <button
          onClick={() => setEditMode(!editMode)}
          className="btn-primary flex items-center justify-center whitespace-nowrap"
        >
          <FiEdit2 className="mr-2" />
          {editMode ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Profile Information</h2>
            
            {editMode ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Username *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiUser className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        className="input-field pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiMail className="text-gray-400" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="btn-secondary flex items-center"
                  >
                    <FiX className="mr-2" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex items-center"
                  >
                    <FiSave className="mr-2" />
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center space-x-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-fitness-blue to-fitness-purple rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {user.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{user.username}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Member Since
                      </label>
                      <div className="flex items-center text-gray-900 dark:text-gray-200">
                        <FiCalendar className="mr-2 text-gray-400" />
                        {formatDate(user.created_at)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                        User ID
                      </label>
                      <p className="text-sm text-gray-900 dark:text-gray-200 font-mono">{user.id}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Fitness Stats</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex justify-center mb-2">
                  <FiActivity className="text-2xl text-fitness-blue" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.totalWorkouts}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Workouts</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex justify-center mb-2">
                  <FiClock className="text-2xl text-fitness-green" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {Math.round(stats.totalDuration / 60)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Training Hours</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex justify-center mb-2">
                  <FiActivity className="text-2xl text-fitness-orange" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.caloriesBurned.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Calories Burned</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex justify-center mb-2">
                  <FiTarget className="text-2xl text-fitness-purple" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.currentStreak}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Day Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button 
                onClick={handleChangePassword}
                className="w-full text-left p-3 bg-blue-50 dark:bg-blue-900/20 text-fitness-blue dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors flex items-center"
              >
                <FiLock className="mr-3" />
                Change Password
              </button>
              <button 
                onClick={handleExportData}
                className="w-full text-left p-3 bg-green-50 dark:bg-green-900/20 text-fitness-green dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors flex items-center"
              >
                <FiDownload className="mr-3" />
                Export Data
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="w-full text-left p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors flex items-center"
              >
                <FiTrash2 className="mr-3" />
                Delete Account
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Account Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Account Type</span>
                <span className="font-semibold text-fitness-blue dark:text-blue-400">Free</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                  Active
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Member Since</span>
                <span className="font-semibold text-gray-900 dark:text-gray-200">
                  {formatDate(user.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}