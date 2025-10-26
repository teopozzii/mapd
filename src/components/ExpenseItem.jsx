import React from 'react'
import { Edit, Trash2, MapPin, Users, DollarSign, Calendar, AlertTriangle, CheckCircle } from 'lucide-react'

const ExpenseItem = ({ 
  expense, 
  participants, 
  stops = [],
  onEdit, 
  onDelete,
  showStopInfo = true 
}) => {
  const getParticipantName = (participantId) => {
    const participant = participants.find(p => p.id === participantId)
    return participant ? participant.name : 'Unknown'
  }

  const getStopName = (stopId) => {
    const stop = stops.find(s => s.id === stopId)
    return stop ? stop.name : 'Unknown Stop'
  }

  const paidByParticipant = participants.find(p => p.id === expense.paidBy)
  const splitParticipants = expense.splitBetween?.map(id => 
    participants.find(p => p.id === id)
  ).filter(Boolean) || []

  const hasWarnings = () => {
    // Check if paidBy is not in splitBetween
    if (expense.paidBy && expense.splitBetween && !expense.splitBetween.includes(expense.paidBy)) {
      return true
    }
    return false
  }

  return (
    <div className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          {/* Main expense info */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-semibold text-gray-900">{expense.description}</h4>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{expense.date}</span>
                </div>
                <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium">
                  {expense.category}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">
                €{parseFloat(expense.amount).toFixed(2)}
              </p>
              {expense.perPersonAmount && splitParticipants.length > 1 && (
                <p className="text-sm text-gray-500">
                  €{expense.perPersonAmount.toFixed(2)} per person
                </p>
              )}
            </div>
          </div>

          {/* Stop information */}
          {showStopInfo && expense.stopId && (
            <div className="flex items-center space-x-2 mb-2 text-sm text-blue-600">
              <MapPin className="h-4 w-4" />
              <span>{getStopName(expense.stopId)}</span>
            </div>
          )}

          {/* Participant information */}
          <div className="space-y-2 text-sm">
            {/* Who paid */}
            {paidByParticipant && (
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-gray-600">
                  Paid by: <span className="font-medium">{paidByParticipant.name}</span>
                </span>
              </div>
            )}

            {/* Split between */}
            {splitParticipants.length > 0 && (
              <div className="flex items-start space-x-2">
                <Users className="h-4 w-4 text-blue-600 mt-0.5" />
                <div>
                  <span className="text-gray-600">Split between: </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {splitParticipants.map((participant) => (
                      <span
                        key={participant.id}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          participant.role === 'organizer' 
                            ? 'bg-purple-100 text-purple-800'
                            : participant.role === 'guide'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {participant.name}
                        {expense.perPersonAmount && (
                          <span className="ml-1 text-gray-600">
                            (€{expense.perPersonAmount.toFixed(2)})
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Special case indicator */}
          {hasWarnings() && (
            <div className="flex items-center space-x-2 mt-2 text-blue-600 text-sm">
              <CheckCircle className="h-4 w-4" />
              <span>Paid by {paidByParticipant?.name} for others</span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => onEdit(expense)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            title="Edit expense"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(expense.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete expense"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ExpenseItem