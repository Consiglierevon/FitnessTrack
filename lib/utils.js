export function formatDate(date, format = 'MMM dd, yyyy') {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatTime(date) {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function calculateBMI(weight, height) {
  if (!weight || !height) return 0
  const heightInMeters = height / 100
  return (weight / (heightInMeters * heightInMeters)).toFixed(1)
}

export function calculateOneRepMax(weight, reps) {
  if (!weight || !reps) return 0
  return Math.round(weight * (1 + reps / 30))
}

export function getWorkoutIntensity(workout) {
  if (!workout.sets || !workout.reps || !workout.weight) return 'Beginner'
  
  const volume = workout.sets * workout.reps * workout.weight
  if (volume > 10000) return 'Advanced'
  if (volume > 5000) return 'Intermediate'
  return 'Beginner'
}

export function getProgressColor(progress) {
  if (progress > 0) return 'text-green-500'
  if (progress < 0) return 'text-red-500'
  return 'text-gray-500'
}

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}