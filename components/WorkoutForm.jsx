'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FiActivity, FiSave, FiX } from 'react-icons/fi'

export default function WorkoutForm({ workout = null, onSuccess }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [exercises, setExercises] = useState([])
  const [formData, setFormData] = useState({
    name: workout?.name || '',
    exercise_id: workout?.exercise_id || '',
    date: workout?.date ? new Date(workout.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    time: workout?.date ? new Date(workout.date).toTimeString().slice(0,5) : new Date().toTimeString().slice(0,5),
    sets: workout?.sets || 3,
    reps: workout?.reps || 10,
    weight: workout?.weight || '',
    duration: workout?.duration || 45,
    notes: workout?.notes || ''
  })

  useEffect(() => {
    fetchExercises()
  }, [])

  const fetchExercises = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/exercises', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setExercises(data)
      } else {
        console.error('Failed to fetch exercises:', response.status)
      }
    } catch (error) {
      console.error('Error fetching exercises:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'sets' || name === 'reps' || name === 'duration' 
        ? parseInt(value) || 0
        : name === 'weight'
        ? parseFloat(value) || 0
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const dateTime = new Date(`${formData.date}T${formData.time}`).toISOString()
      
      const payload = {
        ...formData,
        date: dateTime,
        time: undefined // Remove time from payload since we combined it
      }

      const url = workout 
        ? `/api/workouts/${workout.id}`
        : '/api/workouts'
      
      const method = workout ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        if (onSuccess) {
          onSuccess()
        } else {
          router.push('/workouts')
        }
      } else {
        const error = await response.json()
        alert(error.message || 'Something went wrong')
      }
    } catch (error) {
      console.error('Error saving workout:', error)
      alert('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <FiActivity className="mr-2" />
          {workout ? 'Edit Workout' : 'Create New Workout'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Workout Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
            placeholder="e.g., Chest Day, Leg Day"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Exercise Type
          </label>
          <select
            name="exercise_id"
            value={formData.exercise_id}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          >
            <option value="">Select Exercise</option>
            {exercises.map(exercise => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Time *
          </label>
          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sets *
          </label>
          <input
            type="number"
            name="sets"
            value={formData.sets}
            onChange={handleChange}
            min="1"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reps *
          </label>
          <input
            type="number"
            name="reps"
            value={formData.reps}
            onChange={handleChange}
            min="1"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration (minutes)
          </label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            min="1"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows="4"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fitness-blue focus:border-transparent"
          placeholder="Add any notes about your workout..."
        />
      </div>

      <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center"
        >
          <FiX className="mr-2" />
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-fitness-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center"
        >
          <FiSave className="mr-2" />
          {loading ? 'Saving...' : workout ? 'Update Workout' : 'Create Workout'}
        </button>
      </div>
    </form>
  )
}