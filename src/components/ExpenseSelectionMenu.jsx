import React from 'react'
import { DollarSign, MapPin, Receipt } from 'lucide-react'
import { calculateMenuStats } from '../utils/expenseUtils'

const ExpenseSelectionMenu = ({ 
  stops, 
  expenses,
  onViewSelect 
}) => {
  const stats = calculateMenuStats(expenses, stops)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Expense Management</h1>
        <p className="text-gray-600 mb-8">Select a view to manage your expenses</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* All Expenses Option */}
        <div
          onClick={() => onViewSelect('all')}
          className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-200"
        >
          <div className="text-center">
            <div className="text-4xl mb-3">
              <Receipt className="h-12 w-12 text-blue-600 mx-auto" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">All Expenses</h3>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">
                {stats.all.count} expense{stats.all.count !== 1 ? 's' : ''}
              </p>
              <p className="text-lg font-bold text-green-600">
                €{stats.all.total.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Individual Stop Options */}
        {stops.map((stop) => {
          const stopStats = stats[stop.id] || { count: 0, total: 0 }
          
          return (
            <div
              key={stop.id}
              onClick={() => onViewSelect(stop.id)}
              className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-200"
            >
              <div className="text-center">
                <div className="text-4xl mb-3">
                  <MapPin className="h-12 w-12 text-green-600 mx-auto" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">{stop.name}</h3>
                <p className="text-xs text-gray-500 mb-3">{stop.date}</p>
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">
                    {stopStats.count} expense{stopStats.count !== 1 ? 's' : ''}
                  </p>
                  <p className="text-lg font-bold text-green-600">
                    €{stopStats.total.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          )
        })}

        {/* General Expenses (if any exist) */}
        {stats.general.count > 0 && (
          <div
            onClick={() => onViewSelect('general')}
            className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-gray-200"
          >
            <div className="text-center">
              <div className="text-4xl mb-3">
                <DollarSign className="h-12 w-12 text-gray-600 mx-auto" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">General Expenses</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  {stats.general.count} expense{stats.general.count !== 1 ? 's' : ''}
                </p>
                <p className="text-lg font-bold text-green-600">
                  €{stats.general.total.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Information */}
      {expenses.length === 0 ? (
        <div className="text-center py-12">
          <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No expenses recorded yet</p>
          <p className="text-sm text-gray-400">
            Select "All Expenses" to add your first expense
          </p>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-center">
            <h4 className="font-medium text-blue-900 mb-2">Trip Summary</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-blue-700">Total Expenses</p>
                <p className="font-bold text-blue-900">{stats.all.count}</p>
              </div>
              <div>
                <p className="text-blue-700">Total Amount</p>
                <p className="font-bold text-blue-900">€{stats.all.total.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-blue-700">Stops with Expenses</p>
                <p className="font-bold text-blue-900">
                  {Object.keys(stats).filter(key => 
                    key !== 'all' && key !== 'general' && stats[key].count > 0
                  ).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExpenseSelectionMenu