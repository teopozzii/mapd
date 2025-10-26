import React from 'react'
import { useTrip } from '../context/TripContext'
import { Calendar, MapPin, DollarSign, Users, Ticket, TrendingUp, PieChart } from 'lucide-react'
import { 
  getExpensesByCategory, 
  getStopExpenseTotal, 
  getParticipantBalance,
  getExpensesByStop 
} from '../utils/expenseUtils'

const Dashboard = () => {
  const { state, dispatch } = useTrip()
  const { participants, expenses, itinerary, tickets, itineraries, currentItineraryId } = state

  // If no itinerary is selected, show selection interface
  if (!currentItineraryId) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-gray-600 mb-8">Select an itinerary to view its dashboard</p>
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
                  {itinerary.stops?.length || 0} stops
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
  const purchasedTickets = tickets.filter(ticket => ticket.purchased).length
  const pendingTickets = tickets.length - purchasedTickets
  
  // Expense analytics
  const expensesByCategory = getExpensesByCategory(expenses)
  const expensesByStop = getExpensesByStop(expenses, itinerary)
  const avgExpensePerPerson = participants.length > 0 ? totalExpenses / participants.length : 0
  
  // Get top spending categories
  const topCategories = Object.entries(expensesByCategory)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
  
  // Get participant balances
  const participantBalances = participants.map(participant => ({
    ...participant,
    balance: getParticipantBalance(expenses, participants, participant.id)
  })).sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance))

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{currentItinerary?.emojis}</span>
            <h1 className="text-3xl font-bold text-gray-800">{currentItinerary?.name}</h1>
          </div>
          <button
            onClick={() => dispatch({ type: 'SELECT_ITINERARY', payload: null })}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            ← Back to itineraries
          </button>
        </div>
        <div className="flex items-center space-x-4 text-gray-600">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>Created {new Date(currentItinerary?.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Participants</p>
              <p className="text-2xl font-bold text-gray-900">{participants.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">€{totalExpenses.toFixed(2)}</p>
              <p className="text-xs text-gray-500">
                €{avgExpensePerPerson.toFixed(2)} per person
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Itinerary Stops</p>
              <p className="text-2xl font-bold text-gray-900">{itinerary.length}</p>
            </div>
            <MapPin className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tickets</p>
              <p className="text-2xl font-bold text-gray-900">
                {purchasedTickets}/{tickets.length}
              </p>
              <p className="text-xs text-gray-500">
                {pendingTickets} pending
              </p>
            </div>
            <Ticket className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense Breakdown by Category */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <PieChart className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-800">Top Categories</h2>
          </div>
          {topCategories.length === 0 ? (
            <p className="text-gray-500">No expenses recorded yet</p>
          ) : (
            <div className="space-y-3">
              {topCategories.map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium capitalize">{category}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(amount / totalExpenses) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="font-semibold text-green-600 ml-4">
                    €{amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expense Breakdown by Stop */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="h-5 w-5 text-red-600" />
            <h2 className="text-xl font-semibold text-gray-800">Expenses by Stop</h2>
          </div>
          {Object.keys(expensesByStop).length === 0 ? (
            <p className="text-gray-500">No stop expenses yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(expensesByStop)
                .sort(([,a], [,b]) => b.total - a.total)
                .slice(0, 5)
                .map(([stopName, data]) => (
                  <div key={stopName} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{stopName}</p>
                      <p className="text-sm text-gray-500">{data.count} expenses</p>
                    </div>
                    <span className="font-semibold text-green-600">
                      €{data.total.toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Participant Balances */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-800">Participant Balances</h2>
          </div>
          {participantBalances.length === 0 ? (
            <p className="text-gray-500">No participants yet</p>
          ) : (
            <div className="space-y-3">
              {participantBalances.slice(0, 5).map((participant) => (
                <div key={participant.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{participant.name}</p>
                    <p className="text-sm text-gray-500">{participant.role}</p>
                  </div>
                  <span className={`font-semibold ${
                    participant.balance > 0 
                      ? 'text-green-600' 
                      : participant.balance < 0 
                      ? 'text-red-600' 
                      : 'text-gray-600'
                  }`}>
                    {participant.balance > 0 ? '+' : ''}€{participant.balance.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Expenses</h2>
          {expenses.length === 0 ? (
            <p className="text-gray-500">No expenses recorded yet</p>
          ) : (
            <div className="space-y-3">
              {expenses.slice(-5).reverse().map((expense) => {
                const stop = itinerary.find(s => s.id === expense.stopId)
                const paidBy = participants.find(p => p.id === expense.paidBy)
                return (
                  <div key={expense.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{expense.description}</p>
                      <p className="text-sm text-gray-500">
                        {expense.category} • {paidBy?.name || 'Unknown'}
                        {stop && ` • ${stop.name}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold">€{expense.amount.toFixed(2)}</span>
                      <p className="text-sm text-gray-500">
                        €{expense.perPersonAmount.toFixed(2)}/person
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Stops</h2>
          {itinerary.length === 0 ? (
            <p className="text-gray-500">No stops planned yet</p>
          ) : (
            <div className="space-y-3">
              {itinerary.slice(0, 5).map((stop) => {
                const stopExpenseTotal = getStopExpenseTotal(expenses, stop.id)
                return (
                  <div key={stop.id} className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="font-medium">{stop.name}</p>
                        <p className="text-sm text-gray-500">{stop.date}</p>
                      </div>
                    </div>
                    {stopExpenseTotal > 0 && (
                      <span className="text-sm font-medium text-green-600">
                        €{stopExpenseTotal.toFixed(2)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard