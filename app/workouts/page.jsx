'use client'

import { useState, useEffect } from 'react'
import WorkoutCard from '@/components/WorkoutCard.jsx'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import Link from 'next/link'
import { 
  FiPlus, 
  FiSearch, 
  FiFilter,
  FiCalendar,
  FiActivity,
  FiTrendingUp
} from 'react-icons/fi'

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [stats, setStats] = useState({
    total: 0,
    thisWeek: 0,
    thisMonth: 0
  })

  useEffect(() => {
    fetchWorkouts()
    fetchStats()
  }, [])

  const fetchWorkouts = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/workouts?limit=50', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setWorkouts(data.workouts)
      }
    } catch (error) {
      console.error('Fetch workouts error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/workouts/stats', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Fetch stats error:', error)
    }
  }

  const handleDelete = (id) => {
    setWorkouts(workouts.filter(w => w.id !== id))
  }

  const filteredWorkouts = workouts.filter(workout => {
    const matchesSearch = workout.name.toLowerCase().includes(search.toLowerCase()) ||
                         (workout.exercise_name && workout.exercise_name.toLowerCase().includes(search.toLowerCase()))
    
    const now = new Date()
    const workoutDate = new Date(workout.date)
    const daysDiff = Math.floor((now - workoutDate) / (1000 * 60 * 60 * 24))
    
    let matchesFilter = true
    if (filter === 'today') {
      matchesFilter = daysDiff === 0
    } else if (filter === 'week') {
      matchesFilter = daysDiff <= 7
    } else if (filter === 'month') {
      matchesFilter = daysDiff <= 30
    }

    return matchesSearch && matchesFilter
  })

  return (
    <ProtectedRoute>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workouts</h1>
            <p className="text-gray-600">Track and manage all your workouts</p>
          </div>
          <Link
            href="/workouts/new"
            className="btn-primary flex items-center"
          >
            <FiPlus className="mr-2" />
            New Workout
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Workouts</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiActivity className="text-fitness-blue text-2xl" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Week</p>
                <p className="text-3xl font-bold text-gray-900">{stats.thisWeek}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FiTrendingUp className="text-fitness-green text-2xl" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Month</p>
                <p className="text-3xl font-bold text-gray-900">{stats.thisMonth}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <FiCalendar className="text-fitness-orange text-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search workouts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FiFilter className="text-gray-400" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Workouts List */}
        {loading ? (
          <div className="card">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
            </div>
          </div>
        ) : filteredWorkouts.length > 0 ? (
          <div className="space-y-4">
            {filteredWorkouts.map(workout => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <FiActivity className="text-gray-400 text-4xl mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No workouts found
            </h3>
            <p className="text-gray-600 mb-6">
              {search || filter !== 'all' 
                ? 'Try changing your search or filter'
                : 'Start by creating your first workout'}
            </p>
            <Link
              href="/workouts/new"
              className="btn-primary inline-flex items-center"
            >
              <FiPlus className="mr-2" />
              Create First Workout
            </Link>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}