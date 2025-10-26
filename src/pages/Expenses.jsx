import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { Plus } from 'lucide-react'
import ExpenseSelectionMenu from '../components/ExpenseSelectionMenu'
import ExpenseViewDropdown from '../components/ExpenseViewDropdown'
import ExpenseForm from '../components/ExpenseForm'
import AllExpensesView from '../components/AllExpensesView'
import StopExpensesView from '../components/StopExpensesView'
import { getExpensesForView } from '../utils/expenseUtils'

const Expenses = () => {
  const { state, dispatch } = useTrip()
  const { expenses, participants, itinerary, itineraries, currentItineraryId } = state
  
  const [viewMode, setViewMode] = useState('menu') // 'menu' or 'expenses'
  const [selectedView, setSelectedView] = useState('all') // 'all', 'general', or stopId
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)

  const handleViewSelect = (view) => {
    setSelectedView(view)
    setViewMode('expenses')
  }

  const handleBackToMenu = () => {
    setViewMode('menu')
    setSelectedView('all')
  }

  const handleViewChange = (view) => {
    setSelectedView(view)
  }

  const handleAddExpense = () => {
    setEditingExpense(null)
    setShowForm(true)
  }

  const handleEditExpense = (expense) => {
    setEditingExpense(expense)
    setShowForm(true)
  }

  const handleDeleteExpense = (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      dispatch({
        type: 'DELETE_EXPENSE',
        payload: expenseId
      })
    }
  }

  const handleExpenseSubmit = (expenseData) => {
    if (editingExpense) {
      dispatch({
        type: 'UPDATE_EXPENSE',
        payload: expenseData
      })
    } else {
      dispatch({
        type: 'ADD_EXPENSE',
        payload: expenseData
      })
    }
    setShowForm(false)
    setEditingExpense(null)
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setEditingExpense(null)
  }

  // Get pre-selected stop ID for form based on current view
  const getPreSelectedStopId = () => {
    if (selectedView === 'all' || selectedView === 'general') return null
    return selectedView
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
                  €{(itinerary.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0).toFixed(2)} spent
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

  // Show menu or expense view based on viewMode
  if (viewMode === 'menu') {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-1">
          <button
            onClick={() => dispatch({ type: 'SELECT_ITINERARY', payload: null })}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            ← Back to itineraries
          </button>
        </div>
        
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div></div>
            <button
              onClick={handleAddExpense}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Expense</span>
            </button>
          </div>
          
          <ExpenseSelectionMenu
            stops={itinerary}
            expenses={expenses}
            onViewSelect={handleViewSelect}
          />
        </div>
        
        {/* Expense Form Modal for Menu View */}
        {showForm && (
          <ExpenseForm
            expense={editingExpense}
            preSelectedStopId={null} // No pre-selection from menu
            onSubmit={handleExpenseSubmit}
            onCancel={handleFormCancel}
          />
        )}
      </div>
    )
  }

  // Expense view mode
  const viewExpenses = getExpensesForView(expenses, selectedView)

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-1">
        <button
          onClick={() => dispatch({ type: 'SELECT_ITINERARY', payload: null })}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          ← Back to itineraries
        </button>
      </div>

      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center space-x-3 mb-4">
            <span>{currentItinerary?.emojis}</span>
            <span>Expenses</span>
          </h1>
          
          <ExpenseViewDropdown
            stops={itinerary}
            selectedView={selectedView}
            onViewChange={handleViewChange}
            showBackButton={true}
            onBackToMenu={handleBackToMenu}
          />
        </div>
        
        <button
          onClick={handleAddExpense}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Render appropriate view */}
      {selectedView === 'all' ? (
        <AllExpensesView
          expenses={expenses}
          stops={itinerary}
          participants={participants}
          onEditExpense={handleEditExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      ) : selectedView === 'general' ? (
        <AllExpensesView
          expenses={expenses.filter(exp => !exp.stopId)}
          stops={[]}
          participants={participants}
          onEditExpense={handleEditExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      ) : (
        <StopExpensesView
          stopId={selectedView}
          expenses={expenses}
          stops={itinerary}
          participants={participants}
          onEditExpense={handleEditExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {/* Expense Form Modal */}
      {showForm && (
        <ExpenseForm
          expense={editingExpense}
          preSelectedStopId={getPreSelectedStopId()}
          onSubmit={handleExpenseSubmit}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  )
}

export default Expenses