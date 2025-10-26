import React from 'react'
import { MapPin, Users, AlertTriangle } from 'lucide-react'
import { getParticipantsForStop } from '../utils/expenseUtils'

const StopSelector = ({ 
  stops, 
  participants,
  selectedStopId, 
  onStopChange, 
  allowNone = true,
  showParticipantCounts = true 
}) => {
  const handleChange = (e) => {
    const value = e.target.value
    onStopChange(value === '' ? null : parseInt(value))
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Associated Stop (Optional)
      </label>
      <select
        value={selectedStopId || ''}
        onChange={handleChange}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {allowNone && (
          <option value="">No stop selected (General expense)</option>
        )}
        {stops.map((stop) => {
          const stopParticipants = getParticipantsForStop(participants, stop.id)
          const participantCount = stopParticipants.length
          
          return (
            <option key={stop.id} value={stop.id}>
              {stop.name} - {stop.date}
              {showParticipantCounts && ` (${participantCount} participants)`}
            </option>
          )
        })}
      </select>
      
      {/* Show warning if selected stop has no participants */}
      {selectedStopId && (
        (() => {
          const stopParticipants = getParticipantsForStop(participants, selectedStopId)
          if (stopParticipants.length === 0) {
            return (
              <div className="flex items-center space-x-2 text-amber-600 text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>This stop has no participants who have joined it</span>
              </div>
            )
          }
          return null
        })()
      )}
      
      {/* Show participant info for selected stop */}
      {selectedStopId && showParticipantCounts && (
        (() => {
          const stop = stops.find(s => s.id === selectedStopId)
          const stopParticipants = getParticipantsForStop(participants, selectedStopId)
          
          if (stop && stopParticipants.length > 0) {
            return (
              <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded">
                <div className="flex items-center space-x-2 mb-1">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">{stop.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>
                    {stopParticipants.length} participant{stopParticipants.length !== 1 ? 's' : ''}: {' '}
                    {stopParticipants.map(p => p.name).join(', ')}
                  </span>
                </div>
              </div>
            )
          }
          return null
        })()
      )}
    </div>
  )
}

export default StopSelector