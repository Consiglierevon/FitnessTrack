import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi'

export default function StatsCard({ title, value, unit, change, icon, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600'
  }

  const getTrendIcon = () => {
    if (change > 0) return <FiTrendingUp className="text-green-500" />
    if (change < 0) return <FiTrendingDown className="text-red-500" />
    return <FiMinus className="text-gray-500" />
  }

  const formatChange = (change) => {
    if (change > 0) return `+${change}%`
    if (change < 0) return `${change}%`
    return 'No change'
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <div className="flex items-end space-x-2 mt-2">
            <h3 className="text-3xl font-bold text-gray-900">
              {value}
              {unit && <span className="text-lg text-gray-600 ml-1">{unit}</span>}
            </h3>
            {change !== undefined && (
              <div className="flex items-center space-x-1 mb-1">
                {getTrendIcon()}
                <span className={`text-sm font-medium ${
                  change > 0 ? 'text-green-600' : 
                  change < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {formatChange(change)}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      
      <div className="pt-4 border-t border-gray-100">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full ${
              color === 'blue' ? 'bg-blue-500' :
              color === 'green' ? 'bg-green-500' :
              color === 'orange' ? 'bg-orange-500' :
              color === 'purple' ? 'bg-purple-500' :
              'bg-red-500'
            }`}
            style={{ width: `${Math.min(Math.abs(change) || 0, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}