import React, { createContext, useContext, useReducer } from 'react'

const TripContext = createContext()

const initialState = {
  // User identity system
  currentUser: null, // { id, name, createdAt }
  
  itineraries: [],
  currentItineraryId: null,
  // Legacy support - will be moved to current itinerary
  participants: [],
  expenses: [],
  itinerary: [],
  tickets: []
}

function tripReducer(state, action) {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return {
        ...state,
        currentUser: action.payload
      }
    case 'CREATE_ITINERARY':
      const newItinerary = {
        ...action.payload,
        id: Date.now(),
        participants: state.currentUser ? [{
          ...state.currentUser,
          role: 'organizer',
          joinedStops: [] // Array of stop IDs this participant has joined
        }] : [],
        expenses: [],
        stops: [],
        tickets: []
      }
      return {
        ...state,
        itineraries: [...state.itineraries, newItinerary]
      }
    case 'SELECT_ITINERARY':
      const selectedItinerary = state.itineraries.find(it => it.id === action.payload)
      return {
        ...state,
        currentItineraryId: action.payload,
        // Update legacy state for backward compatibility
        participants: selectedItinerary?.participants || [],
        expenses: selectedItinerary?.expenses || [],
        itinerary: selectedItinerary?.stops || [],
        tickets: selectedItinerary?.tickets || []
      }
    case 'ADD_PARTICIPANT':
      if (!state.currentItineraryId) return state
      const newParticipant = { 
        ...action.payload, 
        id: Date.now(),
        joinedStops: [] // Initialize empty joined stops array
      }
      return {
        ...state,
        participants: [...state.participants, newParticipant],
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, participants: [...it.participants, newParticipant] }
            : it
        )
      }
    case 'REMOVE_PARTICIPANT':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        participants: state.participants.filter(p => p.id !== action.payload),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, participants: it.participants.filter(p => p.id !== action.payload) }
            : it
        )
      }
    case 'ADD_EXPENSE':
      if (!state.currentItineraryId) return state
      const newExpense = {
        ...action.payload,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        // Calculate per-person amount
        perPersonAmount: action.payload.splitBetween?.length > 0 
          ? parseFloat(action.payload.amount) / action.payload.splitBetween.length
          : parseFloat(action.payload.amount)
      }
      return {
        ...state,
        expenses: [...state.expenses, newExpense],
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, expenses: [...it.expenses, newExpense] }
            : it
        )
      }
    case 'UPDATE_EXPENSE':
      if (!state.currentItineraryId) return state
      const updatedExpense = {
        ...action.payload,
        updatedAt: new Date().toISOString(),
        // Recalculate per-person amount
        perPersonAmount: action.payload.splitBetween?.length > 0 
          ? parseFloat(action.payload.amount) / action.payload.splitBetween.length
          : parseFloat(action.payload.amount)
      }
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id ? updatedExpense : expense
        ),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? {
                ...it,
                expenses: it.expenses.map(expense =>
                  expense.id === action.payload.id ? updatedExpense : expense
                )
              }
            : it
        )
      }
    case 'DELETE_EXPENSE':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, expenses: it.expenses.filter(expense => expense.id !== action.payload) }
            : it
        )
      }
    case 'ADD_ITINERARY_STOP':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        itinerary: [...state.itinerary, { ...action.payload, id: Date.now() }],
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, stops: [...it.stops, { ...action.payload, id: Date.now() }] }
            : it
        )
      }
    case 'UPDATE_ITINERARY_STOP':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        itinerary: state.itinerary.map(stop =>
          stop.id === action.payload.id ? { ...stop, ...action.payload } : stop
        ),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? {
                ...it,
                stops: it.stops.map(stop =>
                  stop.id === action.payload.id ? { ...stop, ...action.payload } : stop
                )
              }
            : it
        )
      }
    case 'ADD_TICKET':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        tickets: [...state.tickets, { ...action.payload, id: Date.now() }],
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? { ...it, tickets: [...it.tickets, { ...action.payload, id: Date.now() }] }
            : it
        )
      }
    case 'UPDATE_TICKET_STATUS':
      if (!state.currentItineraryId) return state
      return {
        ...state,
        tickets: state.tickets.map(ticket =>
          ticket.id === action.payload.id
            ? { ...ticket, purchased: action.payload.purchased }
            : ticket
        ),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? {
                ...it,
                tickets: it.tickets.map(ticket =>
                  ticket.id === action.payload.id
                    ? { ...ticket, purchased: action.payload.purchased }
                    : ticket
                )
              }
            : it
        )
      }
    case 'TOGGLE_STOP_PARTICIPATION':
      if (!state.currentItineraryId) return state
      const { participantId, stopId } = action.payload
      
      return {
        ...state,
        participants: state.participants.map(participant =>
          participant.id === participantId
            ? {
                ...participant,
                joinedStops: participant.joinedStops.includes(stopId)
                  ? participant.joinedStops.filter(id => id !== stopId) // Remove if already joined
                  : [...participant.joinedStops, stopId] // Add if not joined
              }
            : participant
        ),
        itineraries: state.itineraries.map(it =>
          it.id === state.currentItineraryId
            ? {
                ...it,
                participants: it.participants.map(participant =>
                  participant.id === participantId
                    ? {
                        ...participant,
                        joinedStops: participant.joinedStops.includes(stopId)
                          ? participant.joinedStops.filter(id => id !== stopId)
                          : [...participant.joinedStops, stopId]
                      }
                    : participant
                )
              }
            : it
        )
      }
    default:
      return state
  }
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)

  return (
    <TripContext.Provider value={{ state, dispatch }}>
      {children}
    </TripContext.Provider>
  )
}

export function useTrip() {
  const context = useContext(TripContext)
  if (!context) {
    throw new Error('useTrip must be used within a TripProvider')
  }
  return context
}