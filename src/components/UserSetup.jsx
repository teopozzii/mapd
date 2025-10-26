import React, { useState } from 'react'
import { useTrip } from '../context/TripContext'
import { User } from 'lucide-react'

const UserSetup = () => {
  const { dispatch } = useTrip()
  const [name, setName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) {
      dispatch({
        type: 'SET_CURRENT_USER',
        payload: {
          id: Date.now(),
          name: name.trim(),
          createdAt: new Date().toISOString()
        }
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <User className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Trip Manager</h1>
          <p className="text-gray-600">Enter your name to get started</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your full name"
              autoFocus
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Continue
          </button>
        </form>
        
        <p className="text-xs text-gray-500 text-center mt-4">
          You'll be automatically added as the organizer of any itineraries you create.
        </p>
      </div>
    </div>
  )
}

export default UserSetup