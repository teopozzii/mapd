import React, { useState } from 'react'
import { ChevronDown, ChevronRight, MapPin, Receipt, DollarSign } from 'lucide-react'
import { groupExpensesByStop, calculateStopTotals } from '../utils/expenseUtils'
import ExpenseItem from './ExpenseItem'

const AllExpensesView = ({ 
  expenses, 
  stops, 
  participants,
  onEditExpense,
  onDeleteExpense 
}) => {
  const [expandedSections, setExpandedSections] = useState({
    general: true,
    ...Object.fromEntries(stops.map(stop => [stop.id, true]))
  })

  const groupedExpenses = groupExpensesByStop(expenses, stops)

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }

  const sortExpensesByDate = (expenses) => {
    return [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">No expenses recorded yet</p>
        <p className="text-sm text-gray-400">
          Add your first expense to get started
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* General Expenses Section */}
      {groupedExpenses.general.length > 0 && (
        <div className="bg-white rounded-lg shadow-md">
          <div 
            className="p-4 border-b cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('general')}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {expandedSections.general ? (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                )}
                <DollarSign className="h-5 w-5 text-gray-600" />
                <div>
                  <h3 className="font-semibold text-gray-800">General Expenses</h3>
                  <p className="text-sm text-gray-500">
                    {groupedExpenses.general.length} expense{groupedExpenses.general.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600">
                  €{groupedExpenses.general.reduce((sum, exp) => sum + parseFloat(exp.amount), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
          
          {expandedSections.general && (
            <div className="p-4 space-y-3">
              {sortExpensesByDate(groupedExpenses.general).map((expense) => (
                <ExpenseItem
                  key={expense.id}
                  expense={expense}
                  participants={participants}
                  onEdit={onEditExpense}
                  onDelete={onDeleteExpense}
                  showStopInfo={false}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stop-based Expenses Sections */}
      {Object.entries(groupedExpenses.stops).map(([stopId, { stop, expenses: stopExpenses }]) => {
        const stopTotals = calculateStopTotals(parseInt(stopId), expenses, participants)
        const isExpanded = expandedSections[stopId]
        
        return (
          <div key={stopId} className="bg-white rounded-lg shadow-md">
            <div 
              className="p-4 border-b cursor-pointer hover:bg-gray-50"
              onClick={() => toggleSection(parseInt(stopId))}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  )}
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-800">{stop.name}</h3>
                    <p className="text-sm text-gray-500">
                      {stop.date} • {stopTotals.expenseCount} expense{stopTotals.expenseCount !== 1 ? 's' : ''}
                      {stopTotals.participantCount > 0 && (
                        <span> • {stopTotals.participantCount} participant{stopTotals.participantCount !== 1 ? 's' : ''}</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    €{stopTotals.totalAmount.toFixed(2)}
                  </p>
                  {stopTotals.participantCount > 0 && (
                    <p className="text-sm text-gray-500">
                      €{stopTotals.averagePerPerson.toFixed(2)} avg/person
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            {isExpanded && (
              <div className="p-4 space-y-3">
                {sortExpensesByDate(stopExpenses).map((expense) => (
                  <ExpenseItem
                    key={expense.id}
                    expense={expense}
                    participants={participants}
                    onEdit={onEditExpense}
                    onDelete={onDeleteExpense}
                    showStopInfo={false}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}

      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-center">
          <h4 className="font-medium text-blue-900 mb-2">Total Summary</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-blue-700">Total Expenses</p>
              <p className="font-bold text-blue-900">{expenses.length}</p>
            </div>
            <div>
              <p className="text-blue-700">Total Amount</p>
              <p className="font-bold text-blue-900">
                €{expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AllExpensesView