import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { X, Plus, Ticket, ShoppingCart, Check, Clock, DollarSign, MapPin, Edit3, Calendar } from 'lucide-react'
import { getStopExpenses, getStopExpenseTotal, getStopExpenseCount } from '../utils/expenseUtils'
import ExpenseForm from './ExpenseForm'

const TicketManager = ({ stop, onClose }) => {
  const { state, dispatch } = useTrip()
  const { tickets } = state
  
  const [activeTab, setActiveTab] = useState('tickets')
  const [showTicketForm, setShowTicketForm] = useState(false)
  const [showProviders, setShowProviders] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [editForm, setEditForm] = useState({
    name: stop.name,
    description: stop.description,
    date: stop.date,
    time: stop.time
  })
  
  const [ticketForm, setTicketForm] = useState({
    type: 'flight',
    from: '',
    to: '',
    date: '',
    time: '',
    provider: '',
    price: '',
    duration: '',
    notes: ''
  })

  // Mock providers for demonstration
  const providers = {
    flight: [
      { name: 'Delta Airlines', price: 299, duration: '2h 30m', rating: 4.2 },
      { name: 'American Airlines', price: 325, duration: '2h 45m', rating: 4.0 },
      { name: 'JetBlue', price: 275, duration: '2h 35m', rating: 4.3 }
    ],
    train: [
      { name: 'Amtrak', price: 89, duration: '4h 15m', rating: 3.8 },
      { name: 'Regional Rail', price: 65, duration: '4h 45m', rating: 3.5 }
    ],
    bus: [
      { name: 'Greyhound', price: 45, duration: '6h 30m', rating: 3.2 },
      { name: 'Megabus', price: 35, duration: '6h 45m', rating: 3.4 },
      { name: 'FlixBus', price: 42, duration: '6h 20m', rating: 3.6 }
    ],
    car: [
      { name: 'Enterprise', price: 120, duration: '1 day', rating: 4.1 },
      { name: 'Hertz', price: 135, duration: '1 day', rating: 4.0 },
      { name: 'Budget', price: 95, duration: '1 day', rating: 3.7 }
    ]
  }

  const stopTickets = tickets.filter(ticket => ticket.stopId === stop.id)
  const stopExpenses = getStopExpenses(state.expenses, stop.id)

  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider)
    setTicketForm({
      ...ticketForm,
      provider: provider.name,
      price: provider.price.toString(),
      duration: provider.duration
    })
    setShowProviders(false)
    setShowTicketForm(true)
  }

  const handleTicketSubmit = (e) => {
    e.preventDefault()
    dispatch({
      type: 'ADD_TICKET',
      payload: {
        ...ticketForm,
        stopId: stop.id,
        stopName: stop.name,
        price: parseFloat(ticketForm.price),
        purchased: false,
        bookingReference: ''
      }
    })
    setTicketForm({
      type: 'flight',
      from: '',
      to: '',
      date: '',
      time: '',
      provider: '',
      price: '',
      duration: '',
      notes: ''
    })
    setShowTicketForm(false)
    setSelectedProvider(null)
  }

  const handlePurchase = (ticketId) => {
    dispatch({
      type: 'UPDATE_TICKET_STATUS',
      payload: { id: ticketId, purchased: true }
    })
  }

  const handleEditSubmit = (e) => {
    e.preventDefault()
    dispatch({
      type: 'UPDATE_ITINERARY_STOP',
      payload: {
        id: stop.id,
        ...editForm
      }
    })
    setShowEditForm(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9998]">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold">{stop.name}</h2>
              <p className="text-gray-600">{stop.date} {stop.time && `at ${stop.time}`}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b">
          <div className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('details')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'details'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Details
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'tickets'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Tickets & Transportation
            </button>
            <button
              onClick={() => setActiveTab('expenses')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'expenses'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Expenses
              {getStopExpenseCount(state.expenses, stop.id) > 0 && (
                <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  €{getStopExpenseTotal(state.expenses, stop.id).toFixed(0)}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Stop Details</h3>
                <button
                  onClick={() => setShowEditForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit</span>
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Stop Name</p>
                      <p className="text-lg font-semibold">{stop.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Date & Time</p>
                      <p className="text-lg">{stop.date} {stop.time && `at ${stop.time}`}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm font-medium text-gray-600 mb-1">Description</p>
                      <p className="text-gray-800">{stop.description || 'No description provided'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Coordinates</p>
                      <p className="text-sm text-gray-700">
                        {stop.latitude.toFixed(6)}, {stop.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'tickets' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Tickets & Transportation</h3>
                <button
                  onClick={() => setShowProviders(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Compare & Book</span>
                </button>
              </div>

          {stopTickets.length === 0 ? (
            <div className="text-center py-8">
              <Ticket className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No tickets booked for this stop yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stopTickets.map((ticket) => (
                <div key={ticket.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {ticket.type.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                          ticket.purchased 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {ticket.purchased ? 'Purchased' : 'Pending'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Route</p>
                          <p className="font-medium">{ticket.from} → {ticket.to}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Provider</p>
                          <p className="font-medium">{ticket.provider}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Date & Time</p>
                          <p className="font-medium">{ticket.date} at {ticket.time}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Duration</p>
                          <p className="font-medium">{ticket.duration}</p>
                        </div>
                      </div>
                      {ticket.notes && (
                        <div className="mt-2">
                          <p className="text-sm text-gray-600">Notes</p>
                          <p className="text-sm">{ticket.notes}</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">€{ticket.price}</p>
                      {!ticket.purchased && (
                        <button
                          onClick={() => handlePurchase(ticket.id)}
                          className="mt-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center space-x-2"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>Purchase</span>
                        </button>
                      )}
                      {ticket.purchased && (
                        <div className="mt-2 flex items-center space-x-2 text-green-600">
                          <Check className="h-4 w-4" />
                          <span className="text-sm">Confirmed</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
            </>
          )}

          {activeTab === 'expenses' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-semibold">Stop Expenses</h3>
                  {getStopExpenseCount(state.expenses, stop.id) > 0 && (
                    <p className="text-sm text-gray-600 mt-1">
                      Total: <span className="font-semibold text-green-600">
                        €{getStopExpenseTotal(state.expenses, stop.id).toFixed(2)}
                      </span> ({getStopExpenseCount(state.expenses, stop.id)} expenses)
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setShowExpenseForm(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Expense</span>
                </button>
              </div>

              {stopExpenses.length === 0 ? (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No expenses recorded for this stop yet</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Add expenses to track spending for this location
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stopExpenses.map((expense) => {
                    const participants = state.participants.filter(p => 
                      expense.splitBetween.includes(p.id)
                    )
                    const paidBy = state.participants.find(p => p.id === expense.paidBy)
                    
                    return (
                      <div key={expense.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="font-semibold text-lg">{expense.description}</h4>
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                {expense.category}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">Paid by</p>
                                <p className="font-medium">{paidBy?.name || 'Unknown'}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Date</p>
                                <p className="font-medium">{expense.date}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Split between</p>
                                <p className="font-medium">
                                  {participants.map(p => p.name).join(', ')}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">Per person</p>
                                <p className="font-medium text-green-600">
                                  €{expense.perPersonAmount.toFixed(2)}
                                </p>
                              </div>
                            </div>
                            
                            {expense.notes && (
                              <div className="mt-3 pt-3 border-t">
                                <p className="text-sm text-gray-600">Notes</p>
                                <p className="text-sm">{expense.notes}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="text-right ml-4">
                            <p className="text-2xl font-bold text-green-600">
                              €{expense.amount.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {participants.length} {participants.length === 1 ? 'person' : 'people'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {showProviders && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000]">
            <div className="bg-white rounded-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">Compare Transportation Options</h3>
                  <button
                    onClick={() => setShowProviders(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {Object.keys(providers).map((type) => (
                    <button
                      key={type}
                      onClick={() => setTicketForm({ ...ticketForm, type })}
                      className={`p-3 rounded-lg border text-center ${
                        ticketForm.type === type
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium capitalize">{type}</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {providers[ticketForm.type].map((provider, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleProviderSelect(provider)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold">{provider.name}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{provider.duration}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span>★ {provider.rating}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">
                            €{provider.price}
                          </div>
                          <button className="mt-1 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                            Select
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {showTicketForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10001]">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">Book Ticket</h3>
                  <button
                    onClick={() => setShowTicketForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleTicketSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      From
                    </label>
                    <input
                      type="text"
                      required
                      value={ticketForm.from}
                      onChange={(e) => setTicketForm({ ...ticketForm, from: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      To
                    </label>
                    <input
                      type="text"
                      required
                      value={ticketForm.to}
                      onChange={(e) => setTicketForm({ ...ticketForm, to: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={ticketForm.date}
                      onChange={(e) => setTicketForm({ ...ticketForm, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Time
                    </label>
                    <input
                      type="time"
                      value={ticketForm.time}
                      onChange={(e) => setTicketForm({ ...ticketForm, time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Provider
                  </label>
                  <input
                    type="text"
                    required
                    value={ticketForm.provider}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={ticketForm.price}
                    onChange={(e) => setTicketForm({ ...ticketForm, price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (optional)
                  </label>
                  <textarea
                    value={ticketForm.notes}
                    onChange={(e) => setTicketForm({ ...ticketForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  />
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Add Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTicketForm(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Expense Form */}
        {showExpenseForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10002]">
            <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">Add Expense for {stop.name}</h3>
                  <button
                    onClick={() => setShowExpenseForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <ExpenseForm
                  onSubmit={() => setShowExpenseForm(false)}
                  onCancel={() => setShowExpenseForm(false)}
                  defaultStopId={stop.id}
                />
              </div>
            </div>
          </div>
        )}

        {/* Edit Stop Form */}
        {showEditForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10002]">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">Edit Stop Details</h3>
                  <button
                    onClick={() => setShowEditForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stop Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={editForm.date}
                      onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Time
                    </label>
                    <input
                      type="time"
                      value={editForm.time}
                      onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditForm(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TicketManager