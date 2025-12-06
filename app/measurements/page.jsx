'use client'

import { useState, useEffect } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute.jsx'
import { 
  FiPlus, 
  FiTrendingUp,
  FiTrendingDown,
  FiCalendar,
  FiBarChart2,
  FiEdit2,
  FiTrash2
} from 'react-icons/fi'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { formatDate, calculateBMI } from '@/lib/utils'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function MeasurementsPage() {
  const [measurements, setMeasurements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    chest: '',
    waist: '',
    hips: '',
    bicep_left: '',
    bicep_right: '',
    thigh_left: '',
    thigh_right: ''
  })

  useEffect(() => {
    fetchMeasurements()
  }, [])

  const fetchMeasurements = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/measurements', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setMeasurements(data.sort((a, b) => new Date(b.date) - new Date(a.date)))
      }
    } catch (error) {
      console.error('Fetch measurements error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? '' : parseFloat(value)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/measurements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const newMeasurement = await response.json()
        setMeasurements(prev => [newMeasurement, ...prev])
        setShowForm(false)
        setFormData({
          date: new Date().toISOString().split('T')[0],
          weight: '',
          height: '',
          chest: '',
          waist: '',
          hips: '',
          bicep_left: '',
          bicep_right: '',
          thigh_left: '',
          thigh_right: ''
        })
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to save measurement')
      }
    } catch (error) {
      console.error('Submit error:', error)
      alert('Network error. Please try again.')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this measurement?')) {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`/api/measurements/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })

        if (response.ok) {
          setMeasurements(measurements.filter(m => m.id !== id))
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  const getLatestMeasurement = () => {
    return measurements.length > 0 ? measurements[0] : null
  }

  const getProgress = (current, previous) => {
    if (!current || !previous) return null
    const change = current - previous
    return {
      value: change,
      percent: previous > 0 ? ((change / previous) * 100).toFixed(1) : 0,
      isPositive: change > 0
    }
  }

  const latest = getLatestMeasurement()
  const previous = measurements.length > 1 ? measurements[1] : null

  const weightProgress = getProgress(latest?.weight, previous?.weight)
  const waistProgress = getProgress(latest?.waist, previous?.waist)

  // Prepare chart data
  const chartData = {
    labels: measurements.slice(0, 10).reverse().map(m => formatDate(m.date)),
    datasets: [
      {
        label: 'Weight (kg)',
        data: measurements.slice(0, 10).reverse().map(m => m.weight),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
      },
      {
        label: 'Waist (cm)',
        data: measurements.slice(0, 10).reverse().map(m => m.waist),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Progress Over Time'
      }
    }
  }

  return (
    <ProtectedRoute>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Body Measurements</h1>
            <p className="text-gray-600">Track your body composition and progress</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center"
          >
            <FiPlus className="mr-2" />
            {showForm ? 'Cancel' : 'New Measurement'}
          </button>
        </div>

        {/* Add Measurement Form */}
        {showForm && (
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Measurement</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    placeholder="e.g., 70.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    name="height"
                    value={formData.height}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className="input-field"
                    placeholder="e.g., 175.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    BMI
                  </label>
                  <input
                    type="text"
                    value={calculateBMI(formData.weight, formData.height)}
                    readOnly
                    className="input-field bg-gray-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chest (cm)
                  </label>
                  <input
                    type="number"
                    name="chest"
                    value={formData.chest}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Waist (cm)
                  </label>
                  <input
                    type="number"
                    name="waist"
                    value={formData.waist}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hips (cm)
                  </label>
                  <input
                    type="number"
                    name="hips"
                    value={formData.hips}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Arms</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Left Bicep (cm)
                      </label>
                      <input
                        type="number"
                        name="bicep_left"
                        value={formData.bicep_left}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Right Bicep (cm)
                      </label>
                      <input
                        type="number"
                        name="bicep_right"
                        value={formData.bicep_right}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Legs</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Left Thigh (cm)
                      </label>
                      <input
                        type="number"
                        name="thigh_left"
                        value={formData.thigh_left}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Right Thigh (cm)
                      </label>
                      <input
                        type="number"
                        name="thigh_right"
                        value={formData.thigh_right}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Save Measurement
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Stats */}
        {latest && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Weight</h3>
                {weightProgress && (
                  <div className={`flex items-center ${weightProgress.isPositive ? 'text-red-500' : 'text-green-500'}`}>
                    {weightProgress.isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
                    <span className="ml-1 text-sm">
                      {weightProgress.isPositive ? '+' : ''}{weightProgress.value.toFixed(1)} kg
                    </span>
                  </div>
                )}
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {latest.weight} kg
              </div>
              <div className="text-sm text-gray-500 mt-2">
                BMI: {calculateBMI(latest.weight, latest.height)}
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Waist</h3>
                {waistProgress && (
                  <div className={`flex items-center ${waistProgress.isPositive ? 'text-red-500' : 'text-green-500'}`}>
                    {waistProgress.isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
                    <span className="ml-1 text-sm">
                      {waistProgress.isPositive ? '+' : ''}{waistProgress.value.toFixed(1)} cm
                    </span>
                  </div>
                )}
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {latest.waist} cm
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Last measurement: {formatDate(latest.date)}
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Chest</h3>
                <FiBarChart2 className="text-gray-400" />
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {latest.chest} cm
              </div>
              <div className="text-sm text-gray-500 mt-2">
                {latest.height && `Height: ${latest.height} cm`}
              </div>
            </div>
          </div>
        )}

        {/* Chart */}
        {measurements.length >= 2 && (
          <div className="card">
            <Line data={chartData} options={chartOptions} height={100} />
          </div>
        )}

        {/* Measurements List */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Measurement History</h2>
            <span className="text-sm text-gray-600">
              {measurements.length} records
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
            </div>
          ) : measurements.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">Date</th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">Weight</th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">BMI</th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">Chest</th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">Waist</th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {measurements.map((measurement) => (
                    <tr key={measurement.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <FiCalendar className="text-gray-400 mr-2" />
                          {formatDate(measurement.date)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {measurement.weight} kg
                      </td>
                      <td className="py-3 px-4">
                        {calculateBMI(measurement.weight, measurement.height)}
                      </td>
                      <td className="py-3 px-4">
                        {measurement.chest} cm
                      </td>
                      <td className="py-3 px-4">
                        {measurement.waist} cm
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button className="p-1 text-gray-500 hover:text-fitness-blue">
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={() => handleDelete(measurement.id)}
                            className="p-1 text-gray-500 hover:text-red-600"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FiBarChart2 className="text-gray-400 text-4xl mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No measurements yet
              </h3>
              <p className="text-gray-600 mb-6">
                Start tracking your body measurements to see your progress
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary inline-flex items-center"
              >
                <FiPlus className="mr-2" />
                Add First Measurement
              </button>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}