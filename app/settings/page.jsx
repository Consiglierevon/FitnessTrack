'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/AuthProvider.jsx'
import { 
  FiSun, 
  FiMoon,
  FiSave,
  FiCheck,
  FiBell,
  FiMail,
  FiTarget,
  FiActivity
} from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, updateSettings } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState({
    theme: 'light',
    measurement_unit: 'metric',
    notifications_enabled: true,
    email_notifications: true,
    goal_weight: null,
    goal_body_fat: null
  })

  useEffect(() => {
    fetchSettings()
  }, [user])

  const fetchSettings = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/settings', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setSettings({
          theme: data.theme || 'light',
          measurement_unit: data.measurement_unit || 'metric',
          notifications_enabled: data.notifications_enabled === 1,
          email_notifications: data.email_notifications === 1,
          goal_weight: data.goal_weight,
          goal_body_fat: data.goal_body_fat
        })
      }
    } catch (error) {
      console.error('Fetch settings error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSave = async () => {
    if (!user) return
    
    setSaving(true)
    const result = await updateSettings({
      ...settings,
      notifications_enabled: settings.notifications_enabled ? 1 : 0,
      email_notifications: settings.email_notifications ? 1 : 0
    })
    
    if (result.success) {
      toast.success('Settings saved successfully!')
    } else {
      toast.error(result.error || 'Failed to save settings')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your account preferences</p>
      </div>

      <div className="space-y-6">
        {/* Theme Settings */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <FiSun className="mr-2" />
            Appearance
          </h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Theme</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Light Theme Option */}
                <button
                  onClick={() => setSettings(prev => ({ ...prev, theme: 'light' }))}
                  className={`p-6 border-2 rounded-xl flex flex-col items-center transition-all ${
                    settings.theme === 'light'
                      ? 'border-fitness-blue bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="w-16 h-16 bg-white border border-gray-300 rounded-lg mb-4 flex items-center justify-center">
                    <FiSun className="text-2xl text-yellow-500" />
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">Light</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 text-center">
                    Bright and clean interface
                  </p>
                  {settings.theme === 'light' && (
                    <div className="mt-4 flex items-center text-fitness-blue">
                      <FiCheck className="mr-2" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </button>

                {/* Dark Theme Option */}
                <button
                  onClick={() => setSettings(prev => ({ ...prev, theme: 'dark' }))}
                  className={`p-6 border-2 rounded-xl flex flex-col items-center transition-all ${
                    settings.theme === 'dark'
                      ? 'border-fitness-blue bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="w-16 h-16 bg-gray-900 border border-gray-700 rounded-lg mb-4 flex items-center justify-center">
                    <FiMoon className="text-2xl text-blue-400" />
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">Dark</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 text-center">
                    Easy on the eyes in low light
                  </p>
                  {settings.theme === 'dark' && (
                    <div className="mt-4 flex items-center text-fitness-blue">
                      <FiCheck className="mr-2" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Units Settings */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <FiActivity className="mr-2" />
            Units
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Measurement System
              </label>
              <select
                name="measurement_unit"
                value={settings.measurement_unit}
                onChange={handleChange}
                className="input-field"
              >
                <option value="metric">Metric (kg, cm)</option>
                <option value="imperial">Imperial (lb, in)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <FiBell className="mr-2" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Push Notifications
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Receive notifications for workouts and goals
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="notifications_enabled"
                  checked={settings.notifications_enabled}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email Notifications
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Receive weekly progress reports via email
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="email_notifications"
                  checked={settings.email_notifications}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Goals Settings */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <FiTarget className="mr-2" />
            Goals
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Goal Weight ({settings.measurement_unit === 'metric' ? 'kg' : 'lb'})
              </label>
              <input
                type="number"
                name="goal_weight"
                value={settings.goal_weight || ''}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter goal weight"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Goal Body Fat (%)
              </label>
              <input
                type="number"
                name="goal_body_fat"
                value={settings.goal_body_fat || ''}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter goal body fat percentage"
                step="0.1"
                min="0"
                max="100"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <FiSave className="mr-2" />
                Save All Settings
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}