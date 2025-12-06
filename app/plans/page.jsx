'use client'

import { useState, useEffect } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import { 
  FiPlus, 
  FiCalendar, 
  FiActivity,
  FiUsers,
  FiTarget,
  FiClock,
  FiEdit2,
  FiTrash2,
  FiCheckCircle
} from 'react-icons/fi'

export default function PlansPage() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration_weeks: 4,
    frequency_per_week: 3,
    goal: ''
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/plans', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setPlans(data)
      }
    } catch (error) {
      console.error('Fetch plans error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'duration_weeks' || name === 'frequency_per_week' 
        ? parseInt(value) || 0
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const newPlan = await response.json()
        setPlans(prev => [newPlan, ...prev])
        setShowCreateForm(false)
        setFormData({
          name: '',
          description: '',
          duration_weeks: 4,
          frequency_per_week: 3,
          goal: ''
        })
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to create plan')
      }
    } catch (error) {
      console.error('Submit error:', error)
      alert('Network error. Please try again.')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`/api/plans/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })

        if (response.ok) {
          setPlans(plans.filter(plan => plan.id !== id))
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  return (
    <ProtectedRoute>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workout Plans</h1>
            <p className="text-gray-600">Create and manage your workout routines</p>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn-primary flex items-center"
          >
            <FiPlus className="mr-2" />
            {showCreateForm ? 'Cancel' : 'New Plan'}
          </button>
        </div>

        {/* Create Plan Form */}
        {showCreateForm && (
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Create New Plan</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Plan Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="e.g., 12-Week Strength Program"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Goal
                  </label>
                  <input
                    type="text"
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., Build muscle, Lose weight"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="Describe your plan..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (weeks)
                  </label>
                  <input
                    type="number"
                    name="duration_weeks"
                    value={formData.duration_weeks}
                    onChange={handleChange}
                    min="1"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency (days per week)
                  </label>
                  <input
                    type="number"
                    name="frequency_per_week"
                    value={formData.frequency_per_week}
                    onChange={handleChange}
                    min="1"
                    max="7"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Plans Grid */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
          </div>
        ) : plans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map(plan => (
              <div key={plan.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                    {plan.goal && (
                      <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {plan.goal}
                      </span>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button className="p-1 text-gray-500 hover:text-fitness-blue">
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="p-1 text-gray-500 hover:text-red-600"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                {plan.description && (
                  <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                )}

                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-sm text-gray-600">
                    <FiCalendar className="mr-2 text-gray-400" />
                    <span>{plan.duration_weeks} weeks</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FiActivity className="mr-2 text-gray-400" />
                    <span>{plan.frequency_per_week} days/week</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FiClock className="mr-2 text-gray-400" />
                    <span>Created {new Date(plan.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <button className="w-full btn-secondary">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <FiTarget className="text-gray-400 text-4xl mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No workout plans yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create a plan to structure your workouts and track progress
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary inline-flex items-center"
            >
              <FiPlus className="mr-2" />
              Create First Plan
            </button>
          </div>
        )}

        {/* Sample Plans */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Sample Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-gray-200 rounded-xl p-6 hover:border-fitness-blue transition-colors">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <FiActivity className="text-fitness-blue text-xl" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Beginner Strength</h3>
              <p className="text-sm text-gray-600 mb-4">
                8-week program focusing on fundamental strength exercises
              </p>
              <div className="flex items-center text-sm text-gray-500">
                <FiUsers className="mr-1" />
                <span>1,234 following</span>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 hover:border-fitness-green transition-colors">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <FiTarget className="text-fitness-green text-xl" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Fat Loss</h3>
              <p className="text-sm text-gray-600 mb-4">
                12-week HIIT and cardio program for weight loss
              </p>
              <div className="flex items-center text-sm text-gray-500">
                <FiUsers className="mr-1" />
                <span>2,567 following</span>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 hover:border-fitness-purple transition-colors">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <FiCheckCircle className="text-fitness-purple text-xl" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Muscle Building</h3>
              <p className="text-sm text-gray-600 mb-4">
                16-week hypertrophy program for muscle growth
              </p>
              <div className="flex items-center text-sm text-gray-500">
                <FiUsers className="mr-1" />
                <span>3,891 following</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}