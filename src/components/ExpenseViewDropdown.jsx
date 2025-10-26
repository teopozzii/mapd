import React from 'react'
import { ChevronDown, ArrowLeft, Receipt, MapPin } from 'lucide-react'

const ExpenseViewDropdown = ({ 
  stops, 
  selectedView, 
  onViewChange, 
  showBackButton = true,
  onBackToMenu = null 
}) => {
  const getCurrentViewName = () => {
    if (selectedView === 'all') return 'All Expenses'
    if (selectedView === 'general') return 'General Expenses'
    const stop = stops.find(s => s.id === selectedView)
    return stop ? `${stop.name} - ${stop.date}` : 'Unknown Stop'
  }

  const handleViewChange = (e) => {
    const value = e.target.value
    if (value === 'all' || value === 'general') {
      onViewChange(value)
    } else {
      onViewChange(parseInt(value))
    }
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center space-x-4">
        {showBackButton && onBackToMenu && (
          <button
            onClick={onBackToMenu}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to menu</span>
          </button>
        )}
        
        <div className="relative">
          <select
            value={selectedView}
            onChange={handleViewChange}
            className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Expenses</option>
            {stops.map((stop) => (
              <option key={stop.id} value={stop.id}>
                {stop.name} - {stop.date}
              </option>
            ))}
            <option value="general">General Expenses</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Current View Indicator */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        {selectedView === 'all' ? (
          <Receipt className="h-4 w-4" />
        ) : selectedView === 'general' ? (
          <Receipt className="h-4 w-4" />
        ) : (
          <MapPin className="h-4 w-4" />
        )}
        <span className="font-medium">{getCurrentViewName()}</span>
      </div>
    </div>
  )
}

export default ExpenseViewDropdown