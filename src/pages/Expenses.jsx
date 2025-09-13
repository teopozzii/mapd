import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { Plus, Trash2, DollarSign } from 'lucide-react'

const Expenses = () => {
  const { state, dispatch } = useTrip()
  const { expenses, participants, itineraries, currentItineraryId } = state
  
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    paidBy: '',
    splitBetween: [],
    date: new Date().toISOString().split('T')[0]
  })

  const categories = ['food', 'transport', 'accommodation', 'activities', 'shopping', 'other']

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch({
      type: 'ADD_EXPENSE',
      payload: {
        ...formData,
        amount: parseFloat(formData.amount),
        splitBetween: formData.splitBetween.length > 0 ? formData.splitBetween : participants.map(p => p.id)
      }
    })
    setFormData({
      description: '',
      amount: '',
      category: 'food',
      paidBy: '',
      splitBetween: [],
      date: new Date().toISOString().split('T')[0]
    })
    setShowForm(false)
  }

  // If no itinerary is selected, show selection interface
  if (!currentItineraryId) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Expenses</h1>
          <p className="text-gray-600 mb-8">Select an itinerary to manage its expenses</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {itineraries.map((itinerary) => (
            <div
              key={itinerary.id}
              onClick={() => dispatch({ type: 'SELECT_ITINERARY', payload: itinerary.id })}
              className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-200"
            >
              <div className="text-center">
                <div className="text-4xl mb-3">{itinerary.emojis}</div>
                <h3 className="font-semibold text-gray-800">{itinerary.name}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  ${(itinerary.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0).toFixed(2)} spent
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {itineraries.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No itineraries created yet</p>
            <button
              onClick={() => window.location.href = '/maps'}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Create your first itinerary
            </button>
          </div>
        )}
      </div>
    )
  }

  const currentItinerary = itineraries.find(it => it.id === currentItineraryId)
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <button
              onClick={() => dispatch({ type: 'SELECT_ITINERARY', payload: null })}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← Back to itineraries
            </button>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center space-x-3">
            <span>{currentItinerary?.emojis}</span>
            <span>Expenses</span>
          </h1>
          <p className="text-gray-600">Total: ${totalExpenses.toFixed(2)}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Add New Expense</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <div className="flex space-x-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add Expense
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Expense History</h2>
          {expenses.length === 0 ? (
            <p className="text-gray-500">No expenses recorded yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Date</th>
                    <th className="text-left py-2">Description</th>
                    <th className="text-left py-2">Category</th>
                    <th className="text-right py-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="border-b">
                      <td className="py-3">{expense.date}</td>
                      <td className="py-3">{expense.description}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-sm">
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3 text-right font-semibold">
                        ${expense.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Expenses