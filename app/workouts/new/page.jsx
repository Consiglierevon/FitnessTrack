'use client'

import WorkoutForm from '@/components/WorkoutForm.jsx'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import { useRouter } from 'next/navigation'

export default function NewWorkoutPage() {
  const router = useRouter()

  const handleSuccess = () => {
    router.push('/workouts')
  }

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Workout</h1>
          <p className="text-gray-600">Log your workout details</p>
        </div>
        <WorkoutForm onSuccess={handleSuccess} />
      </div>
    </ProtectedRoute>
  )
}