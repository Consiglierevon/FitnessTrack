'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import Link from 'next/link'
import { 
  FiCalendar, 
  FiClock, 
  FiActivity,
  FiEdit2,
  FiArrowLeft,
  FiTrash2
} from 'react-icons/fi'
import { formatDate, formatTime, calculateOneRepMax } from '@/lib/utils'

export default function WorkoutDetailPage() {
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(true)
  const { id } = useParams()
  const router = useRouter()

  useEffect(() => {
    if (id) {
      fetchWorkout()
    }
  }, [id])

  const fetchWorkout = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/workouts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setWorkout(data)
      } else if (response.status === 404) {
        router.push('/workouts')
      }
    } catch (error) {
      console.error('Fetch workout error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`/api/workouts/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })

        if (response.ok) {
          router.push('/workouts')
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
        </div>
      </ProtectedRoute>
    )
  }

  if (!workout) {
    return (
      <ProtectedRoute>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Workout not found</h2>
          <Link href="/workouts" className="text-fitness-blue hover:text-blue-700">
            Back to Workouts
          </Link>
        </div>
      </ProtectedRoute>
    )
  }

  const oneRepMax = calculateOneRepMax(workout.weight, workout.reps)
  const totalVolume = (workout.sets * workout.reps * workout.weight).toFixed(1)

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/workouts"
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <FiArrowLeft />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{workout.name}</h1>
              {workout.exercise_name && (
                <p className="text-gray-600">{workout.exercise_name}</p>
              )}
            </div>
          </div>
          <div className="flex space-x-2">
            <Link
              href={`/workouts/${id}/edit`}
              className="btn-primary flex items-center"
            >
              <FiEdit2 className="mr-2" />
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 flex items-center"
            >
              <FiTrash2 className="mr-2" />
              Delete
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <div className="text-3xl font-bold text-fitness-blue">{workout.sets}</div>
            <div className="text-sm text-gray-600">Sets</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-fitness-green">{workout.reps}</div>
            <div className="text-sm text-gray-600">Reps</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-fitness-orange">{workout.weight} kg</div>
            <div className="text-sm text-gray-600">Weight</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-fitness-purple">{workout.duration} min</div>
            <div className="text-sm text-gray-600">Duration</div>
          </div>
        </div>

        {/* Advanced Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FiActivity className="mr-2" />
              Performance Metrics
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">One Rep Max (Estimated)</span>
                <span className="font-semibold">{oneRepMax} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Volume</span>
                <span className="font-semibold">{totalVolume} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Intensity</span>
                <span className="font-semibold">
                  {workout.weight > 0 ? ((workout.weight / oneRepMax) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FiCalendar className="mr-2" />
              Workout Details
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiCalendar className="text-gray-400 mr-2" />
                  <span className="text-gray-600">Date</span>
                </div>
                <span className="font-semibold">{formatDate(workout.date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiClock className="text-gray-400 mr-2" />
                  <span className="text-gray-600">Time</span>
                </div>
                <span className="font-semibold">{formatTime(workout.date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Created</span>
                <span className="font-semibold">{formatDate(workout.created_at)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {workout.notes && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{workout.notes}</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}