import React, { useState, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet'
import { useTrip } from '../context/TripContext'
import { MapPin, Calendar, DollarSign, Plus } from 'lucide-react'
import TicketManager from '../components/TicketManager'
import { getStopExpenseTotal, getStopExpenseCount } from '../utils/expenseUtils'

// Component to handle map clicks and mouse movement
const MapClickHandler = ({ onMapClick, onMouseMove, hoverPosition }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng)
    },
    mousemove: (e) => {
      onMouseMove(e.latlng)
    }
  })

  return hoverPosition ? (
    <Marker 
      position={[hoverPosition.lat, hoverPosition.lng]}
      opacity={0.6}
    />
  ) : null
}

const Maps = () => {
  const { state, dispatch } = useTrip()
  const { itinerary, itineraries, currentItineraryId } = state
  
  const [showStopForm, setShowStopForm] = useState(false)
  const [selectedStop, setSelectedStop] = useState(null)
  const [hoverPosition, setHoverPosition] = useState(null)
  const [showCreateItinerary, setShowCreateItinerary] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    time: '',
    latitude: 45.4642,
    longitude: 9.1900,
    duration: ''
  })
  const [newItineraryForm, setNewItineraryForm] = useState({
    name: '',
    emojis: ''
  })

  const handleMapClick = useCallback((latlng) => {
    setFormData({
      name: '',
      description: '',
      date: '',
      time: '',
      latitude: latlng.lat,
      longitude: latlng.lng,
      duration: ''
    })
    setShowStopForm(true)
    setHoverPosition(null)
  }, [])

  const handleMouseMove = useCallback((latlng) => {
    setHoverPosition(latlng)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch({
      type: 'ADD_ITINERARY_STOP',
      payload: {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      }
    })
    setFormData({
      name: '',
      description: '',
      date: '',
      time: '',
      latitude: 45.4642,
      longitude: 9.1900,
      duration: ''
    })
    setShowStopForm(false)
  }

  const handleCreateItinerary = (e) => {
    e.preventDefault()
    dispatch({
      type: 'CREATE_ITINERARY',
      payload: {
        name: newItineraryForm.name,
        emojis: newItineraryForm.emojis,
        createdAt: new Date().toISOString()
      }
    })
    setNewItineraryForm({ name: '', emojis: '' })
    setShowCreateItinerary(false)
  }

  const handleSelectItinerary = (itineraryId) => {
    dispatch({
      type: 'SELECT_ITINERARY',
      payload: itineraryId
    })
  }

  // Sort stops by date and time, separating past and future stops
  const sortStops = (stops) => {
    const now = new Date()
    const currentDate = now.toISOString().split('T')[0]
    const currentTime = now.toTimeString().slice(0, 5)
    
    const futureStops = []
    const pastStops = []
    
    stops.forEach(stop => {
      const stopDateTime = new Date(`${stop.date}T${stop.time || '00:00'}`)
      const nowDateTime = new Date()
      
      if (stopDateTime < nowDateTime) {
        pastStops.push(stop)
      } else {
        futureStops.push(stop)
      }
    })
    
    // Sort future stops by date/time (earliest first)
    futureStops.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
      const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
      return dateA - dateB
    })
    
    // Sort past stops by date/time (most recent first)
    pastStops.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
      const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
      return dateB - dateA
    })
    
    return { futureStops, pastStops }
  }

  const { futureStops, pastStops } = sortStops(itinerary)
  const sortedItinerary = [...futureStops, ...pastStops]

  const center = sortedItinerary.length > 0 
    ? [sortedItinerary[0].latitude, sortedItinerary[0].longitude]
    : [45.4642, 9.1900]

  // Check if any modal is open to hide the map
  const isModalOpen = showStopForm || selectedStop || showCreateItinerary

  // Helper function to check if a stop is in the past
  const isStopPast = (stop) => {
    const stopDateTime = new Date(`${stop.date}T${stop.time || '00:00'}`)
    const nowDateTime = new Date()
    return stopDateTime < nowDateTime
  }

  // If no itinerary is selected, show the itinerary selection menu
  if (!currentItineraryId) {
    return (
      <div className="space-y-6 relative">
        {/* Full page overlay when modal is open */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-30 z-[9000]" />
        )}
        
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Maps & Itinerary</h1>
          <p className="text-gray-600 mb-8">Select an itinerary to start planning your trip</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {itineraries.map((itinerary) => (
            <div
              key={itinerary.id}
              onClick={() => handleSelectItinerary(itinerary.id)}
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
          
          <div
            onClick={() => setShowCreateItinerary(true)}
            className="bg-gray-50 rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50"
          >
            <div className="text-center">
              <div className="text-4xl mb-3">➕</div>
              <h3 className="font-semibold text-gray-600">Create new itinerary...</h3>
            </div>
          </div>
        </div>

        {showCreateItinerary && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Create New Itinerary</h2>
              <form onSubmit={handleCreateItinerary} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Itinerary Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newItineraryForm.name}
                    onChange={(e) => setNewItineraryForm({ ...newItineraryForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Summer Europe Trip"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Emojis (1-2 emojis)
                  </label>
                  <input
                    type="text"
                    required
                    value={newItineraryForm.emojis}
                    onChange={(e) => setNewItineraryForm({ ...newItineraryForm, emojis: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="🏖️🌴 or ⛰️🎿"
                    maxLength="4"
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Create Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateItinerary(false)}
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
    )
  }

  const currentItinerary = itineraries.find(it => it.id === currentItineraryId)

  return (
    <div className="space-y-6 relative">
      {/* Full page overlay when modal is open */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 z-[9000]" />
      )}
      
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
            <span>{currentItinerary?.name}</span>
          </h1>
        </div>
        <div className="text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
          <MapPin className="h-4 w-4 inline mr-2" />
          Click anywhere on the map to add a stop
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="h-96 rounded-lg overflow-hidden">
              {!isModalOpen ? (
                <MapContainer
                  center={center}
                  zoom={10}
                  style={{ height: '100%', width: '100%', cursor: 'crosshair' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <MapClickHandler 
                    onMapClick={handleMapClick}
                    onMouseMove={handleMouseMove}
                    hoverPosition={hoverPosition}
                  />
                  
                  {/* Connecting lines between stops in chronological order */}
                  {futureStops.length > 1 && (
                    <Polyline
                      positions={futureStops.map(stop => [stop.latitude, stop.longitude])}
                      color="#3B82F6"
                      weight={3}
                      opacity={0.7}
                      dashArray="5, 10"
                    />
                  )}
                  
                  {sortedItinerary.map((stop, index) => (
                    <Marker
                      key={stop.id}
                      position={[stop.latitude, stop.longitude]}
                    >
                      <Popup>
                        <div className="p-2">
                          <h3 className="font-semibold">{stop.name}</h3>
                          <p className="text-sm text-gray-600">{stop.description}</p>
                          <p className="text-sm text-gray-500">{stop.date} {stop.time && `at ${stop.time}`}</p>
                          {getStopExpenseCount(state.expenses, stop.id) > 0 && (
                            <div className="mt-2 pt-2 border-t">
                              <div className="flex items-center space-x-2 text-sm">
                                <DollarSign className="h-4 w-4 text-green-600" />
                                <span className="text-green-600 font-medium">
                                  €{getStopExpenseTotal(state.expenses, stop.id).toFixed(2)}
                                </span>
                                <span className="text-gray-500">
                                  ({getStopExpenseCount(state.expenses, stop.id)} expenses)
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              ) : (
                <div className="h-full w-full bg-gray-100 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Map hidden while modal is open</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-xl font-semibold mb-4">Itinerary</h2>
            {sortedItinerary.length === 0 ? (
              <p className="text-gray-500">No stops planned yet</p>
            ) : (
              <div className="space-y-3">
                {/* Future stops section */}
                {futureStops.length > 0 && (
                  <>
                    {futureStops.map((stop) => (
                      <div
                        key={stop.id}
                        className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 relative"
                        onClick={() => setSelectedStop(stop)}
                      >
                        <div className="flex items-start space-x-3">
                          <MapPin className="h-5 w-5 text-blue-600 mt-1" />
                          <div className="flex-1">
                            <h3 className="font-medium">{stop.name}</h3>
                            <p className="text-sm text-gray-600">{stop.description}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-500">
                                {stop.date} {stop.time && `at ${stop.time}`}
                              </span>
                            </div>
                            {getStopExpenseCount(state.expenses, stop.id) > 0 && (
                              <div className="flex items-center space-x-2 mt-2">
                                <DollarSign className="h-4 w-4 text-green-600" />
                                <span className="text-sm text-green-600 font-medium">
                                  €{getStopExpenseTotal(state.expenses, stop.id).toFixed(2)}
                                </span>
                                <span className="text-sm text-gray-500">
                                  ({getStopExpenseCount(state.expenses, stop.id)} expenses)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
                
                {/* Past stops section */}
                {pastStops.length > 0 && (
                  <>
                    {futureStops.length > 0 && (
                      <div className="border-t pt-3 mt-4">
                        <p className="text-sm text-gray-500 font-medium mb-3">Past Stops</p>
                      </div>
                    )}
                    {pastStops.map((stop) => (
                      <div
                        key={stop.id}
                        className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 relative bg-gray-50 border-gray-300"
                        onClick={() => setSelectedStop(stop)}
                      >
                        {/* Past due banner */}
                        <div className="absolute top-2 right-2">
                          <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                            Past
                          </span>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                          <div className="flex-1 pr-12">
                            <h3 className="font-medium text-gray-700">{stop.name}</h3>
                            <p className="text-sm text-gray-500">{stop.description}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-400">
                                {stop.date} {stop.time && `at ${stop.time}`}
                              </span>
                            </div>
                            {getStopExpenseCount(state.expenses, stop.id) > 0 && (
                              <div className="flex items-center space-x-2 mt-2">
                                <DollarSign className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-500 font-medium">
                                  €{getStopExpenseTotal(state.expenses, stop.id).toFixed(2)}
                                </span>
                                <span className="text-sm text-gray-400">
                                  ({getStopExpenseCount(state.expenses, stop.id)} expenses)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showStopForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Add New Stop</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stop Name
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
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-sm text-gray-600 mb-2">Selected Location:</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Latitude:</span> {formData.latitude.toFixed(6)}
                  </div>
                  <div>
                    <span className="font-medium">Longitude:</span> {formData.longitude.toFixed(6)}
                  </div>
                </div>
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Add Stop
                </button>
                <button
                  type="button"
                  onClick={() => setShowStopForm(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStop && (
        <TicketManager
          stop={selectedStop}
          onClose={() => setSelectedStop(null)}
        />
      )}
    </div>
  )
}

export default Maps