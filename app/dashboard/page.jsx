'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import StatsCard from '@/components/StatsCard.jsx'
import WorkoutCard from '@/components/WorkoutCard.jsx'
import { 
  FiActivity, 
  FiTrendingUp, 
  FiTarget, 
  FiCalendar,
  FiBarChart2,
  FiClock,
  FiPlus
} from 'react-icons/fi'
import Link from 'next/link'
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalDuration: 0,
    caloriesBurned: 0,
    currentStreak: 0
  })
  const [recentWorkouts, setRecentWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }
    fetchDashboardData()
  }, [router])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      const [statsRes, workoutsRes] = await Promise.all([
        fetch('/api/dashboard/stats', { headers }),
        fetch('/api/workouts?limit=3', { headers })
      ])

      if (statsRes.status === 401 || workoutsRes.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
        return
      }

      if (!statsRes.ok || !workoutsRes.ok) {
        console.error('Failed to fetch dashboard data')
        return
      }

      const statsData = await statsRes.json()
      const workoutsData = await workoutsRes.json()
      
      setStats(statsData)
      setRecentWorkouts(workoutsData)
      generateChartData()
      
    } catch (error) {
      console.error('Dashboard error:', error)
      localStorage.removeItem('token')
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  const generateChartData = () => {
    const data = {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Workout Duration (min)',
          data: [60, 45, 75, 50, 80, 65, 90],
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    }
    setChartData(data)
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Weekly Activity',
        font: {
          size: 16
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        ticks: {
          stepSize: 20
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fitness-blue"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your fitness overview.</p>
        </div>
        <Link
          href="/workouts/new"
          className="btn-primary flex items-center justify-center whitespace-nowrap"
        >
          <FiPlus className="mr-2" />
          New Workout
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Workouts"
          value={stats.totalWorkouts}
          change={12}
          icon={<FiActivity size={24} />}
          color="blue"
        />
        <StatsCard
          title="Total Duration"
          value={Math.round(stats.totalDuration / 60)}
          unit="hours"
          change={8}
          icon={<FiClock size={24} />}
          color="green"
        />
        <StatsCard
          title="Calories Burned"
          value={stats.caloriesBurned.toLocaleString()}
          change={15}
          icon={<FiTrendingUp size={24} />}
          color="orange"
        />
        <StatsCard
          title="Current Streak"
          value={stats.currentStreak}
          unit="days"
          change={5}
          icon={<FiTarget size={24} />}
          color="purple"
        />
      </div>

      {/* Charts and Recent Workouts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
            <h2 className="text-xl font-bold text-gray-900">Activity Overview</h2>
            <select className="input-field w-full sm:w-auto">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-80">
            {chartData && (
              <Line data={chartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="space-y-4">
            <Link
              href="/log-it"
              className="flex items-center p-4 bg-blue-50 text-fitness-blue rounded-lg hover:bg-blue-100 transition-colors"
            >
              <FiPlus className="mr-3" />
              <span>Quick Log Exercise</span>
            </Link>
            <Link
              href="/measurements"
              className="flex items-center p-4 bg-green-50 text-fitness-green rounded-lg hover:bg-green-100 transition-colors"
            >
              <FiBarChart2 className="mr-3" />
              <span>Log Measurements</span>
            </Link>
            <Link
              href="/plans"
              className="flex items-center p-4 bg-purple-50 text-fitness-purple rounded-lg hover:bg-purple-100 transition-colors"
            >
              <FiCalendar className="mr-3" />
              <span>View Workout Plans</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Workouts</h2>
          <Link
            href="/workouts"
            className="text-fitness-blue hover:text-blue-700 font-medium"
          >
            View All →
          </Link>
        </div>
        {recentWorkouts.length > 0 ? (
          <div className="space-y-4">
            {recentWorkouts.map(workout => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onDelete={fetchDashboardData}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FiActivity className="text-gray-400 text-4xl mx-auto mb-4" />
            <p className="text-gray-500">No workouts yet. Start your first workout!</p>
            <Link
              href="/workouts/new"
              className="inline-block mt-4 text-fitness-blue hover:text-blue-700 font-medium"
            >
              Create your first workout →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}