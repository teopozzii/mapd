import React from 'react'
import { Users, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react'
import { calculatePerPersonAmount } from '../utils/expenseUtils'

const ParticipantSelector = ({
  participants,
  selectedParticipantIds = [],
  onParticipantChange,
  paidBy,
  onPaidByChange,
  amount = 0,
  showCalculations = true
}) => {
  const handleParticipantToggle = (participantId) => {
    const isSelected = selectedParticipantIds.includes(participantId)
    let newSelection
    
    if (isSelected) {
      newSelection = selectedParticipantIds.filter(id => id !== participantId)
    } else {
      newSelection = [...selectedParticipantIds, participantId]
    }
    
    onParticipantChange(newSelection)
    // Note: We no longer clear paidBy when removing someone from the split
    // This allows the payer to remain separate from those bearing the cost
  }

  const handlePaidByChange = (participantId) => {
    onPaidByChange(participantId)
    // Note: We no longer auto-include the payer in the split
    // This allows someone to pay for others without bearing the cost themselves
  }

  const perPersonAmount = calculatePerPersonAmount(amount, selectedParticipantIds)
  const totalAmount = parseFloat(amount) || 0

  return (
    <div className="space-y-4">
      {/* Participant Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Split Between Participants
        </label>
        
        {participants.length === 0 ? (
          <div className="text-sm text-gray-500 p-3 border border-gray-200 rounded-md">
            No participants available for selection
          </div>
        ) : (
          <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-2">
            {participants.map((participant) => {
              const isSelected = selectedParticipantIds.includes(participant.id)
              const isPayer = paidBy === participant.id
              
              return (
                <div
                  key={participant.id}
                  className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-blue-50 border border-blue-200' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleParticipantToggle(participant.id)}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // Handled by div onClick
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                    <div>
                      <span className="font-medium">{participant.name}</span>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                        participant.role === 'organizer' 
                          ? 'bg-purple-100 text-purple-800'
                          : participant.role === 'guide'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {participant.role}
                      </span>
                    </div>
                  </div>
                  
                  {isPayer && (
                    <div className="flex items-center space-x-1 text-green-600 text-sm">
                      <DollarSign className="h-4 w-4" />
                      <span>Paid</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
        
        {/* Selection Summary */}
        {selectedParticipantIds.length > 0 && (
          <div className="mt-2 text-sm text-gray-600">
            {selectedParticipantIds.length} participant{selectedParticipantIds.length !== 1 ? 's' : ''} selected
          </div>
        )}
      </div>

      {/* Who Paid Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Who Paid?
        </label>
        <select
          value={paidBy || ''}
          onChange={(e) => handlePaidByChange(e.target.value ? parseInt(e.target.value) : null)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select who paid...</option>
          {participants.map((participant) => (
            <option key={participant.id} value={participant.id}>
              {participant.name}
            </option>
          ))}
        </select>
        
        {/* Info if payer is not in split */}
        {paidBy && !selectedParticipantIds.includes(paidBy) && (
          <div className="flex items-center space-x-2 text-blue-600 text-sm mt-1">
            <CheckCircle className="h-4 w-4" />
            <span>The payer is covering this expense for others</span>
          </div>
        )}
      </div>

      {/* Calculations Display */}
      {showCalculations && totalAmount > 0 && selectedParticipantIds.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-md p-3">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="font-medium text-green-800">Expense Breakdown</span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Total Amount:</span>
              <span className="font-medium">€{totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Split {selectedParticipantIds.length} ways:</span>
              <span className="font-medium">€{perPersonAmount.toFixed(2)} per person</span>
            </div>
            {paidBy && (
              <div className="flex justify-between text-green-700">
                <span>Paid by:</span>
                <span className="font-medium">
                  {participants.find(p => p.id === paidBy)?.name}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Validation Warnings */}
      {selectedParticipantIds.length === 0 && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <AlertTriangle className="h-4 w-4" />
          <span>At least one participant must be selected</span>
        </div>
      )}
    </div>
  )
}

export default ParticipantSelector