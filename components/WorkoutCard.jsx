import Link from 'next/link'
import { FiActivity, FiClock, FiCalendar, FiEdit2, FiTrash2 } from 'react-icons/fi'
import { formatDate, formatTime, getWorkoutIntensity } from '@/lib/utils'

export default function WorkoutCard({ workout, onDelete }) {
  const intensity = getWorkoutIntensity(workout)
  const intensityColors = {
    Beginner: 'bg-green-100 text-green-800',
    Intermediate: 'bg-yellow-100 text-yellow-800',
    Advanced: 'bg-red-100 text-red-800'
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      try {
        const response = await fetch(`/api/workouts/${workout.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        
        if (response.ok) {
          onDelete?.(workout.id)
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{workout.name}</h3>
          <div className="flex items-center space-x-4 mt-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${intensityColors[intensity]}`}>
              {intensity}
            </span>
            {workout.exercise_name && (
              <span className="text-sm text-gray-600">{workout.exercise_name}</span>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          <Link
            href={`/workouts/${workout.id}/edit`}
            className="p-2 text-gray-500 hover:text-fitness-blue hover:bg-blue-50 rounded-lg transition-colors"
          >
            <FiEdit2 />
          </Link>
          <button
            onClick={handleDelete}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <FiCalendar className="text-gray-400" />
          <span className="text-sm text-gray-600">{formatDate(workout.date)}</span>
        </div>
        <div className="flex items-center space-x-2">
          <FiClock className="text-gray-400" />
          <span className="text-sm text-gray-600">{formatTime(workout.date)}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-fitness-blue">{workout.sets || 0}</div>
          <div className="text-xs text-gray-500">Sets</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-fitness-green">{workout.reps || 0}</div>
          <div className="text-xs text-gray-500">Reps</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-fitness-orange">{workout.weight || 0}kg</div>
          <div className="text-xs text-gray-500">Weight</div>
        </div>
      </div>

      {workout.notes && (
        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg mb-4">
          {workout.notes}
        </p>
      )}

      <div className="flex justify-between items-center">
        <Link
          href={`/workouts/${workout.id}`}
          className="text-sm text-fitness-blue hover:text-blue-700 font-medium"
        >
          View Details →
        </Link>
        <span className="text-xs text-gray-400">
          Duration: {workout.duration || 30} min
        </span>
      </div>
    </div>
  )
}