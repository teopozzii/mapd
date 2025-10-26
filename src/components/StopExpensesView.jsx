import React from 'react'
import { MapPin, Users, Calendar, Receipt } from 'lucide-react'
import { calculateStopTotals, getParticipantsForStop } from '../utils/expenseUtils'
import ExpenseItem from './ExpenseItem'

const StopExpensesView = ({ 
  stopId, 
  expenses, 
  stops, 
  participants,
  onEditExpense,
  onDeleteExpense 
}) => {
  const stop = stops.find(s => s.id === stopId)
  const stopExpenses = expenses.filter(expense => expense.stopId === stopId)
  const stopParticipants = getParticipantsForStop(participants, stopId)
  const stopTotals = calculateStopTotals(stopId, expenses, participants)

  const sortExpensesByDate = (expenses) => {
    return [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  if (!stop) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Stop not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stop Information Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <MapPin className="h-8 w-8 text-blue-600 mt-1" />
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{stop.name}</h2>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{stop.date} {stop.time && `at ${stop.time}`}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{stopParticipants.length} participant{stopParticipants.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
              {stop.description && (
                <p className="text-gray-600 mt-2">{stop.description}</p>
              )}
            </div>
          </div>
          
          {/* Financial Summary */}
          <div className="text-right">
            <p className="text-3xl font-bold text-green-600">
              €{stopTotals.totalAmount.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500">
              {stopTotals.expenseCount} expense{stopTotals.expenseCount !== 1 ? 's' : ''}
            </p>
            {stopTotals.participantCount > 0 && (
              <p className="text-sm text-gray-500">
                €{stopTotals.averagePerPerson.toFixed(2)} avg/person
              </p>
            )}
          </div>
        </div>

        {/* Participants List */}
        {stopParticipants.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="font-medium text-gray-700 mb-2">Participants:</h4>
            <div className="flex flex-wrap gap-2">
              {stopParticipants.map((participant) => (
                <span
                  key={participant.id}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    participant.role === 'organizer' 
                      ? 'bg-purple-100 text-purple-800'
                      : participant.role === 'guide'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {participant.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-4 border-b">
          <h3 className="text-xl font-semibold text-gray-800">Expenses</h3>
        </div>
        
        {stopExpenses.length === 0 ? (
          <div className="text-center py-12">
            <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No expenses for this stop yet</p>
            <p className="text-sm text-gray-400">
              Add an expense to track costs for this location
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {sortExpensesByDate(stopExpenses).map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                participants={participants}
                onEdit={onEditExpense}
                onDelete={onDeleteExpense}
                showStopInfo={false} // Don't show stop info since we're in stop context
              />
            ))}
          </div>
        )}
      </div>

      {/* Detailed Financial Breakdown */}
      {stopExpenses.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-900 mb-3">Financial Breakdown</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-green-700">Total Spent</p>
              <p className="font-bold text-green-900">€{stopTotals.totalAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-green-700">Number of Expenses</p>
              <p className="font-bold text-green-900">{stopTotals.expenseCount}</p>
            </div>
            <div>
              <p className="text-green-700">Average per Participant</p>
              <p className="font-bold text-green-900">
                {stopTotals.participantCount > 0 
                  ? `€${stopTotals.averagePerPerson.toFixed(2)}`
                  : 'N/A'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StopExpensesView