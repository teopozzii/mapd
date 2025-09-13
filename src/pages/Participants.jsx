import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { Plus, Users, Mail, Phone, Trash2, UserCheck, UserX } from 'lucide-react'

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

  const toggleStopParticipation = (participantId, stopId) => {
    // This would update participant's joined stops
    // For now, we'll just show the concept
    console.log('Toggle participation for participant', participantId, 'in stop', stopId)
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
                      <div className="flex-1">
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
                {itinerary.map((stop) => (
                  <div key={stop.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">{stop.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{stop.date}</p>
                    
                    {participants.length === 0 ? (
                      <p className="text-sm text-gray-500">No participants to assign</p>
                    ) : (
                      <div className="space-y-2">
                        {participants.map((participant) => (
                          <div key={participant.id} className="flex items-center justify-between">
                            <span className="text-sm">{participant.name}</span>
                            <button
                              onClick={() => toggleStopParticipation(participant.id, stop.id)}
                              className="flex items-center space-x-1 text-sm"
                            >
                              {/* For demo, randomly show some as joined */}
                              {Math.random() > 0.5 ? (
                                <>
                                  <UserCheck className="h-4 w-4 text-green-600" />
                                  <span className="text-green-600">Joined</span>
                                </>
                              ) : (
                                <>
                                  <UserX className="h-4 w-4 text-gray-400" />
                                  <span className="text-gray-400">Not joined</span>
                                </>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Participants