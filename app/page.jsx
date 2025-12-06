import Link from 'next/link'
import { FiActivity, FiTrendingUp, FiUsers, FiTarget } from 'react-icons/fi'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <div className="text-center py-16 px-4">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Track Your <span className="text-fitness-blue">Fitness</span> Journey
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
          A modern fitness tracker to monitor your workouts, progress, and achieve your fitness goals.
          Join thousands of users transforming their lives.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="btn-primary text-lg px-8 py-3"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="btn-secondary text-lg px-8 py-3"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Why Choose FitTrack?
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiActivity className="text-fitness-blue text-2xl" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Workout Tracking</h3>
            <p className="text-gray-600">
              Log and track all your workouts with detailed analytics and progress reports.
            </p>
          </div>

          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiTrendingUp className="text-fitness-green text-2xl" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Progress Analytics</h3>
            <p className="text-gray-600">
              Visualize your progress with charts and insights to stay motivated.
            </p>
          </div>

          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiTarget className="text-fitness-orange text-2xl" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Goal Setting</h3>
            <p className="text-gray-600">
              Set and track fitness goals with personalized recommendations.
            </p>
          </div>

          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiUsers className="text-fitness-purple text-2xl" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Community</h3>
            <p className="text-gray-600">
              Connect with other fitness enthusiasts and share your journey.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-fitness-blue to-fitness-purple text-white py-16 px-4 rounded-3xl max-w-6xl mx-auto my-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-6">Start Your Fitness Journey Today</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of users who have transformed their lives with FitTrack
          </p>
          <Link
            href="/register"
            className="inline-block bg-white text-fitness-blue px-8 py-3 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  )
}