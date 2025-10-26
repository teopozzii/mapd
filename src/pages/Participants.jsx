import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { Plus, Users, Mail, Phone, Trash2, UserCheck, UserX, X, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { getParticipantExpenseTotal, getParticipantBalance, getParticipantExpenses } from '../utils/expenseUtils'

const Participants = () => {
  const { state, dispatch } = useTrip()
  const { participants, itinerary, itineraries, currentItineraryId } = state
  
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'participant',
    joinedStops: []
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch({
      type: 'ADD_PARTICIPANT',
      payload: formData
    })
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'participant',
      joinedStops: []
    })
    setShowForm(false)
  }

  const handleRemoveParticipant = (id) => {
    dispatch({
      type: 'REMOVE_PARTICIPANT',
      payload: id
    })
  }

  const [showParticipantsModal, setShowParticipantsModal] = useState(false)
  const [selectedStopId, setSelectedStopId] = useState(null)
  const [selectedParticipant, setSelectedParticipant] = useState(null)

  const toggleStopParticipation = (participantId, stopId) => {
    dispatch({
      type: 'TOGGLE_STOP_PARTICIPATION',
      payload: { participantId, stopId }
    })
  }

  const isParticipantJoined = (participant, stopId) => {
    return participant.joinedStops && participant.joinedStops.includes(stopId)
  }

  const toggleMyParticipation = (stopId) => {
    const currentUser = state.currentUser
    if (currentUser) {
      // Find current user in participants
      const userParticipant = participants.find(p => p.name === currentUser.name)
      if (userParticipant) {
        toggleStopParticipation(userParticipant.id, stopId)
      }
    }
  }

  const getCurrentUserParticipation = (stopId) => {
    const currentUser = state.currentUser
    if (!currentUser) return false
    const userParticipant = participants.find(p => p.name === currentUser.name)
    return userParticipant ? isParticipantJoined(userParticipant, stopId) : false
  }

  // Sort stops chronologically (same logic as Maps page)
  const sortStops = (stops) => {
    const now = new Date()
    const futureStops = []
    const pastStops = []
    
    stops.forEach(stop => {
      const stopDateTime = new Date(`${stop.date}T${stop.time || '00:00'}`)
      if (stopDateTime < now) {
        pastStops.push(stop)
      } else {
        futureStops.push(stop)
      }
    })
    
    // Future: earliest first, Past: most recent first
    futureStops.sort((a, b) => new Date(`${a.date}T${a.time || '00:00'}`) - new Date(`${b.date}T${b.time || '00:00'}`))
    pastStops.sort((a, b) => new Date(`${b.date}T${b.time || '00:00'}`) - new Date(`${a.date}T${a.time || '00:00'}`))
    
    return [...futureStops, ...pastStops]
  }

  const sortedItinerary = sortStops(itinerary)

  // Get participant's joined stops in chronological order
  const getParticipantStops = (participant) => {
    if (!participant.joinedStops) return []
    const joinedStops = sortedItinerary.filter(stop => 
      participant.joinedStops.includes(stop.id)
    )
    return joinedStops
  }

  // If no itinerary is selected, show selection interface
  if (!currentItineraryId) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Participants</h1>
          <p className="text-gray-600 mb-8">Select an itinerary to manage its participants</p>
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
                  {itinerary.participants?.length || 0} participants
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
            <span>Participants</span>
          </h1>
          <p className="text-gray-600">{participants.length} people in this itinerary</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Participant</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Add New Participant</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="participant">Participant</option>
                  <option value="organizer">Organizer</option>
                  <option value="guide">Guide</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add Participant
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">All Participants</h2>
            {participants.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No participants added yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {participants.map((participant) => (
                  <div key={participant.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div 
                        className="flex-1 cursor-pointer hover:bg-gray-50 -m-2 p-2 rounded"
                        onClick={() => setSelectedParticipant(participant)}
                      >
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg">{participant.name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            participant.role === 'organizer' 
                              ? 'bg-purple-100 text-purple-800'
                              : participant.role === 'guide'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {participant.role}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {participant.email && (
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Mail className="h-4 w-4" />
                              <span>{participant.email}</span>
                            </div>
                          )}
                          {participant.phone && (
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              <span>{participant.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between mt-3 pt-2 border-t">
                            <div className="text-xs text-gray-500">
                              {getParticipantStops(participant).length} stops joined • Click to view details
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                              <div className="flex items-center space-x-1">
                                <DollarSign className="h-4 w-4 text-green-600" />
                                <span className="text-green-600 font-medium">
                                  €{getParticipantExpenseTotal(state.expenses, participant.id).toFixed(0)}
                                </span>
                              </div>
                              {(() => {
                                const balance = getParticipantBalance(state.expenses, state.participants, participant.id)
                                return balance !== 0 && (
                                  <div className={`flex items-center space-x-1 ${
                                    balance > 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {balance > 0 ? (
                                      <TrendingUp className="h-4 w-4" />
                                    ) : (
                                      <TrendingDown className="h-4 w-4" />
                                    )}
                                    <span className="font-medium">
                                      €{Math.abs(balance).toFixed(0)}
                                    </span>
                                  </div>
                                )
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveParticipant(participant.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Stop Participation</h2>
            {itinerary.length === 0 ? (
              <p className="text-gray-500">No stops planned yet</p>
            ) : (
              <div className="space-y-4">
                {sortedItinerary.map((stop) => (
                  <div key={stop.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">{stop.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{stop.date} {stop.time && `at ${stop.time}`}</p>
                    
                    {participants.length === 0 ? (
                      <p className="text-sm text-gray-500">No participants to assign</p>
                    ) : (
                      <div className="space-y-3">
                        {/* My participation toggle */}
                        <div className="flex items-center justify-between p-2 bg-blue-50 rounded-md">
                          <span className="text-sm font-medium text-blue-900">
                            Me ({state.currentUser?.name})
                          </span>
                          <button
                            onClick={() => toggleMyParticipation(stop.id)}
                            className={`flex items-center space-x-1 text-sm px-3 py-1 rounded-full ${
                              getCurrentUserParticipation(stop.id)
                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            {getCurrentUserParticipation(stop.id) ? (
                              <>
                                <UserCheck className="h-4 w-4" />
                                <span>Joined</span>
                              </>
                            ) : (
                              <>
                                <UserX className="h-4 w-4" />
                                <span>Join</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* View all participants button */}
                        {participants.length > 1 && (
                          <button
                            onClick={() => {
                              setSelectedStopId(stop.id)
                              setShowParticipantsModal(true)
                            }}
                            className="w-full text-sm text-blue-600 hover:text-blue-800 py-2 border border-blue-200 rounded-md hover:bg-blue-50"
                          >
                            View All Participants ({participants.length - 1} others)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All Participants Modal */}
      {showParticipantsModal && selectedStopId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-semibold">Manage Participants</h3>
                  <p className="text-sm text-gray-600">
                    {sortedItinerary.find(s => s.id === selectedStopId)?.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowParticipantsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-3">
                {participants.map((participant) => (
                  <div key={participant.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div>
                        <p className="font-medium">{participant.name}</p>
                        <p className="text-sm text-gray-500">{participant.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleStopParticipation(participant.id, selectedStopId)}
                      className={`flex items-center space-x-1 text-sm px-3 py-1 rounded-full ${
                        isParticipantJoined(participant, selectedStopId)
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {isParticipantJoined(participant, selectedStopId) ? (
                        <>
                          <UserCheck className="h-4 w-4" />
                          <span>Joined</span>
                        </>
                      ) : (
                        <>
                          <UserX className="h-4 w-4" />
                          <span>Join</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Participant Detail Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-semibold">{selectedParticipant.name}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      selectedParticipant.role === 'organizer' 
                        ? 'bg-purple-100 text-purple-800'
                        : selectedParticipant.role === 'guide'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {selectedParticipant.role}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedParticipant(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Contact Info */}
              {(selectedParticipant.email || selectedParticipant.phone) && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Contact Information</h4>
                  <div className="space-y-2">
                    {selectedParticipant.email && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Mail className="h-4 w-4" />
                        <span>{selectedParticipant.email}</span>
                      </div>
                    )}
                    {selectedParticipant.phone && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4" />
                        <span>{selectedParticipant.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Financial Summary */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Financial Summary</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Expenses</p>
                      <p className="text-lg font-semibold text-green-600">
                        €{getParticipantExpenseTotal(state.expenses, selectedParticipant.id).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Balance</p>
                      {(() => {
                        const balance = getParticipantBalance(state.expenses, state.participants, selectedParticipant.id)
                        return (
                          <p className={`text-lg font-semibold ${
                            balance > 0 ? 'text-green-600' : balance < 0 ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {balance > 0 ? '+' : ''}€{balance.toFixed(2)}
                          </p>
                        )
                      })()}
                    </div>
                  </div>
                  
                  {/* Expense History */}
                  {(() => {
                    const participantExpenses = getParticipantExpenses(state.expenses, selectedParticipant.id)
                    return participantExpenses.length > 0 && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-sm font-medium text-gray-700 mb-2">Recent Expenses</p>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {participantExpenses.slice(0, 5).map((expense) => {
                            const stop = state.itinerary.find(s => s.id === expense.stopId)
                            return (
                              <div key={expense.id} className="flex justify-between items-center text-sm">
                                <div>
                                  <span className="font-medium">{expense.description}</span>
                                  {stop && (
                                    <span className="text-gray-500 ml-2">@ {stop.name}</span>
                                  )}
                                </div>
                                <span className="text-green-600 font-medium">
                                  €{expense.perPersonAmount.toFixed(2)}
                                </span>
                              </div>
                            )
                          })}
                          {participantExpenses.length > 5 && (
                            <p className="text-xs text-gray-500 text-center">
                              +{participantExpenses.length - 5} more expenses
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>

              {/* Joined Stops */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Joined Stops ({getParticipantStops(selectedParticipant).length})
                </h4>
                {getParticipantStops(selectedParticipant).length === 0 ? (
                  <p className="text-sm text-gray-500">Not participating in any stops yet</p>
                ) : (
                  <div className="space-y-3">
                    {getParticipantStops(selectedParticipant).map((stop) => {
                      const isPast = new Date(`${stop.date}T${stop.time || '00:00'}`) < new Date()
                      return (
                        <div 
                          key={stop.id} 
                          className={`border rounded-lg p-3 ${
                            isPast ? 'bg-gray-50 border-gray-300' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className={`font-medium ${isPast ? 'text-gray-700' : 'text-gray-900'}`}>
                                {stop.name}
                              </h5>
                              <p className={`text-sm ${isPast ? 'text-gray-500' : 'text-gray-600'}`}>
                                {stop.date} {stop.time && `at ${stop.time}`}
                              </p>
                              {stop.description && (
                                <p className={`text-sm mt-1 ${isPast ? 'text-gray-500' : 'text-gray-600'}`}>
                                  {stop.description}
                                </p>
                              )}
                            </div>
                            {isPast && (
                              <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                                Past
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Participants