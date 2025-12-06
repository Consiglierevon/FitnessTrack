'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import WorkoutForm from '@/components/WorkoutForm.jsx'
import Link from 'next/link'
import { FiArrowLeft, FiAlertCircle } from 'react-icons/fi'

export default function EditWorkoutPage() {
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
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
        setError('Workout not found')
      }
    } catch (error) {
      console.error('Fetch workout error:', error)
      setError('Failed to load workout')
    } finally {
      setLoading(false)
    }
  }

  const handleSuccess = () => {
    router.push(`/workouts/${id}`)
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

  if (error) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto">
          <div className="mb-4">
            <Link
              href={`/workouts/${id}`}
              className="inline-flex items-center text-gray-600 hover:text-gray-900"
            >
              <FiArrowLeft className="mr-2" />
              Back to Workout
            </Link>
          </div>
          <div className="card text-center py-12">
            <FiAlertCircle className="text-red-500 text-4xl mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{error}</h3>
            <Link
              href="/workouts"
              className="inline-block mt-4 text-fitness-blue hover:text-blue-700"
            >
              View All Workouts
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <Link
              href={`/workouts/${id}`}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <FiArrowLeft />
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Workout</h1>
          </div>
          <p className="text-gray-600">Update your workout details</p>
        </div>
        <WorkoutForm workout={workout} onSuccess={handleSuccess} />
      </div>
    </ProtectedRoute>
  )
}