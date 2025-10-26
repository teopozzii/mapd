import React, { useState, useEffect } from 'react'
import { useTrip } from '../context/TripContext'
import { X, AlertTriangle } from 'lucide-react'
import StopSelector from './StopSelector'
import ParticipantSelector from './ParticipantSelector'
import { validateExpense, getParticipantsForStop } from '../utils/expenseUtils'

const ExpenseForm = ({ 
  expense = null, 
  preSelectedStopId = null, 
  onSubmit, 
  onCancel 
}) => {
  const { state } = useTrip()
  const { participants, itinerary } = state
  
  const categories = ['food', 'transport', 'accommodation', 'activities', 'shopping', 'other']
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    date: new Date().toISOString().split('T')[0],
    stopId: preSelectedStopId,
    paidBy: null,
    splitBetween: []
  })
  
  const [errors, setErrors] = useState([])
  const [availableParticipants, setAvailableParticipants] = useState(participants)

  // Initialize form data for editing
  useEffect(() => {
    if (expense) {
      setFormData({
        description: expense.description || '',
        amount: expense.amount?.toString() || '',
        category: expense.category || 'food',
        date: expense.date || new Date().toISOString().split('T')[0],
        stopId: expense.stopId || null,
        paidBy: expense.paidBy || null,
        splitBetween: expense.splitBetween || []
      })
    }
  }, [expense])

  // Update available participants when stop selection changes
  useEffect(() => {
    if (formData.stopId) {
      const stopParticipants = getParticipantsForStop(participants, formData.stopId)
      setAvailableParticipants(stopParticipants)
      
      // Filter out participants who haven't joined this stop
      const validSplitBetween = formData.splitBetween.filter(participantId =>
        stopParticipants.some(p => p.id === participantId)
      )
      
      if (validSplitBetween.length !== formData.splitBetween.length) {
        setFormData(prev => ({ ...prev, splitBetween: validSplitBetween }))
      }
      
      // Clear paidBy if they haven't joined this stop
      if (formData.paidBy && !stopParticipants.some(p => p.id === formData.paidBy)) {
        setFormData(prev => ({ ...prev, paidBy: null }))
      }
    } else {
      setAvailableParticipants(participants)
    }
  }, [formData.stopId, participants])

  // Validate form data in real-time
  useEffect(() => {
    const validation = validateExpense(formData, participants)
    setErrors(validation.errors)
  }, [formData, participants])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const validation = validateExpense(formData, participants)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    const expenseData = {
      ...formData,
      amount: parseFloat(formData.amount),
      id: expense?.id // Include ID for updates
    }

    onSubmit(expenseData)
  }

  const handleStopChange = (stopId) => {
    setFormData(prev => ({ ...prev, stopId }))
  }

  const handleParticipantChange = (participantIds) => {
    setFormData(prev => ({ ...prev, splitBetween: participantIds }))
  }

  const handlePaidByChange = (participantId) => {
    setFormData(prev => ({ ...prev, paidBy: participantId }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {expense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Expense Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <input
                type="text"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Dinner at restaurant"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (€) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Stop Selection */}
          <StopSelector
            stops={itinerary}
            participants={participants}
            selectedStopId={formData.stopId}
            onStopChange={handleStopChange}
            allowNone={true}
            showParticipantCounts={true}
          />

          {/* Participant Selection */}
          <ParticipantSelector
            participants={availableParticipants}
            selectedParticipantIds={formData.splitBetween}
            onParticipantChange={handleParticipantChange}
            paidBy={formData.paidBy}
            onPaidByChange={handlePaidByChange}
            amount={formData.amount}
            showCalculations={true}
          />

          {/* Error Display */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="font-medium text-red-800">Please fix the following issues:</span>
              </div>
              <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex space-x-4 pt-4 border-t">
            <button
              type="submit"
              disabled={errors.length > 0}
              className={`px-6 py-2 rounded-md font-medium ${
                errors.length > 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {expense ? 'Update Expense' : 'Add Expense'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ExpenseForm