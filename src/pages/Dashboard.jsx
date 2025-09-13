import React from 'react'
import { useTrip } from '../context/TripContext'
import { Calendar, MapPin, DollarSign, Users, Ticket } from 'lucide-react'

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
              <p className="text-2xl font-bold text-gray-900">${totalExpenses.toFixed(2)}</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Expenses</h2>
          {expenses.length === 0 ? (
            <p className="text-gray-500">No expenses recorded yet</p>
          ) : (
            <div className="space-y-3">
              {expenses.slice(-5).map((expense) => (
                <div key={expense.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-500">{expense.category}</p>
                  </div>
                  <span className="font-semibold">${expense.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Stops</h2>
          {itinerary.length === 0 ? (
            <p className="text-gray-500">No stops planned yet</p>
          ) : (
            <div className="space-y-3">
              {itinerary.slice(0, 5).map((stop) => (
                <div key={stop.id} className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="font-medium">{stop.name}</p>
                    <p className="text-sm text-gray-500">{stop.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard