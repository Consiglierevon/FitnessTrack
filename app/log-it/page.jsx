'use client'

import { useState, useEffect } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import { 
  FiPlus, 
  FiActivity, 
  FiClock,
  FiSave,
  FiX,
  FiCheckCircle
} from 'react-icons/fi'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

export default function QuickLogPage() {
  const [exercises, setExercises] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    exercise_id: '',
    sets: 3,
    reps: 10,
    weight: '',
    notes: ''
  })
  const router = useRouter()

  useEffect(() => {
    fetchExercises()
    fetchRecentLogs()
  }, [])

  const fetchExercises = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/exercises', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setExercises(data)
      }
    } catch (error) {
      console.error('Fetch exercises error:', error)
    }
  }

  const fetchRecentLogs = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/quick-logs?limit=10', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setRecentLogs(data)
      }
    } catch (error) {
      console.error('Fetch recent logs error:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'sets' || name === 'reps' 
        ? parseInt(value) || 0
        : name === 'weight'
        ? parseFloat(value) || 0
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/quick-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setSuccess(true)
        setFormData({
          exercise_id: '',
          sets: 3,
          reps: 10,
          weight: '',
          notes: ''
        })
        fetchRecentLogs()
        
        // Reset success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000)
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to save log')
      }
    } catch (error) {
      console.error('Submit error:', error)
      alert('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteLog = async (id) => {
    if (window.confirm('Are you sure you want to delete this log?')) {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`/api/quick-logs/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })

        if (response.ok) {
          setRecentLogs(recentLogs.filter(log => log.id !== id))
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quick Log</h1>
            <p className="text-gray-600">Quickly log your exercises on the go</p>
          </div>
          <button
            onClick={() => router.push('/workouts/new')}
            className="btn-secondary flex items-center"
          >
            <FiPlus className="mr-2" />
            Full Workout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Log Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <FiActivity className="mr-2" />
                Log Exercise
              </h2>

              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center text-green-700">
                  <FiCheckCircle className="mr-2" />
                  Exercise logged successfully!
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Exercise *
                  </label>
                  <select
                    name="exercise_id"
                    value={formData.exercise_id}
                    onChange={handleChange}
                    required
                    className="input-field"
                  >
                    <option value="">Select Exercise</option>
                    {exercises.map(exercise => (
                      <option key={exercise.id} value={exercise.id}>
                        {exercise.name}
                        {exercise.category && ` (${exercise.category})`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sets
                    </label>
                    <input
                      type="number"
                      name="sets"
                      value={formData.sets}
                      onChange={handleChange}
                      min="1"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reps
                    </label>
                    <input
                      type="number"
                      name="reps"
                      value={formData.reps}
                      onChange={handleChange}
                      min="1"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      className="input-field"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="3"
                    className="input-field"
                    placeholder="Add any notes about this set..."
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setFormData({
                      exercise_id: '',
                      sets: 3,
                      reps: 10,
                      weight: '',
                      notes: ''
                    })}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <FiX className="mr-2" />
                    Clear
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !formData.exercise_id}
                    className="btn-primary flex items-center"
                  >
                    <FiSave className="mr-2" />
                    {loading ? 'Saving...' : 'Save Log'}
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Logs */}
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <FiClock className="mr-2" />
                  Recent Logs
                </h2>
                <button
                  onClick={fetchRecentLogs}
                  className="text-sm text-fitness-blue hover:text-blue-700"
                >
                  Refresh
                </button>
              </div>

              {recentLogs.length > 0 ? (
                <div className="space-y-3">
                  {recentLogs.map(log => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-gray-900">
                            {log.exercise_name}
                          </h4>
                          <span className="text-xs text-gray-500">
                            {format(new Date(log.created_at), 'h:mm a')}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{log.sets} sets</span>
                          <span>×</span>
                          <span>{log.reps} reps</span>
                          {log.weight > 0 && (
                            <>
                              <span>×</span>
                              <span>{log.weight} kg</span>
                            </>
                          )}
                        </div>
                        {log.notes && (
                          <p className="text-sm text-gray-500 mt-2">{log.notes}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="ml-4 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FiActivity className="text-gray-400 text-3xl mx-auto mb-4" />
                  <p className="text-gray-600">No recent logs</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Your quick logs will appear here
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Today's Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Exercises</span>
                  <span className="font-bold text-gray-900">
                    {recentLogs.filter(log => 
                      new Date(log.created_at).toDateString() === new Date().toDateString()
                    ).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Sets</span>
                  <span className="font-bold text-gray-900">
                    {recentLogs
                      .filter(log => 
                        new Date(log.created_at).toDateString() === new Date().toDateString()
                      )
                      .reduce((total, log) => total + log.sets, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Volume</span>
                  <span className="font-bold text-gray-900">
                    {recentLogs
                      .filter(log => 
                        new Date(log.created_at).toDateString() === new Date().toDateString()
                      )
                      .reduce((total, log) => total + (log.sets * log.reps * log.weight), 0)
                      .toFixed(1)} kg
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Tips
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-xs font-bold text-fitness-blue">1</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    Use quick log for fast tracking during workouts
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-xs font-bold text-fitness-green">2</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    Add notes for form tips or how you felt
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-xs font-bold text-fitness-purple">3</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    Create full workouts for detailed planning
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}