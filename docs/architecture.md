# Architecture Overview

## Component Dependency Map

```
App.jsx
├── UserSetup.jsx ──── TripContext.jsx (user identity)
├── Navbar.jsx
└── Pages/
    ├── Dashboard.jsx ──┐
    ├── Maps.jsx ───────┼─── TripContext.jsx
    ├── Expenses.jsx ───┤
    └── Participants.jsx┘
         │
         └── Components/
             └── TicketManager.jsx
```

## Data Flow Architecture

### State Management
- **Central Store**: `TripContext.jsx`
- **Multi-Entity Pattern**: Each itinerary is isolated
- **Backward Compatibility**: Legacy state maintained alongside new structure

### Critical Dependencies
1. **All Pages** depend on `TripContext` for data
2. **Maps.jsx** depends on `TicketManager.jsx` for stop interactions
3. **TicketManager.jsx** depends on `TripContext` for ticket operations
4. **Modal System** depends on z-index hierarchy across all components

## Breaking Change Risk Areas

### High Risk (Changes here affect multiple components)
- `TripContext.jsx` - Central state management
- Multi-itinerary selection logic (present in all pages)
- Modal z-index system
- Date sorting logic (affects Maps and Dashboard)
- **Expense-Stop-Participant relationships** - **NEW HIGH RISK AREA**

### Medium Risk (Changes affect specific workflows)
- `TicketManager.jsx` - Complex but isolated
- Map interaction patterns
- Form validation patterns

### Low Risk (Isolated changes)
- Individual page styling
- Static content
- Icon changes

## State Shape (Critical for Consistency)

```javascript
{
  // User identity system
  currentUser: {
    id: number,
    name: string,
    createdAt: string
  } | null,
  
  // Multi-itinerary system
  itineraries: [
    {
      id: number,
      name: string,
      emojis: string,
      createdAt: string,
      participants: [
        {
          id: number,
          name: string,
          email: string,
          phone: string,
          role: 'organizer' | 'guide' | 'participant',
          joinedStops: Array<number> // Stop IDs this participant has joined
        }
      ],
      expenses: [
        {
          id: number,
          description: string,
          amount: number,
          category: string,
          date: string,
          stopId: number | null,        // NEW: Associated stop
          paidBy: number,               // NEW: Participant ID who paid
          splitBetween: Array<number>,  // NEW: Participant IDs in split
          perPersonAmount: number       // NEW: Calculated field
        }
      ],
      stops: Array,
      tickets: Array
    }
  ],
  currentItineraryId: number | null,
  
  // Legacy compatibility (DO NOT REMOVE)
  participants: Array,
  expenses: Array,
  itinerary: Array,
  tickets: Array
}
```

## Context Actions (Must maintain consistency)

### Pattern Template
```javascript
case 'ACTION_NAME':
  if (!state.currentItineraryId) return state
  return {
    ...state,
    // Update legacy state
    legacyField: newValue,
    // Update itinerary-specific state
    itineraries: state.itineraries.map(it =>
      it.id === state.currentItineraryId
        ? { ...it, field: newValue }
        : it
    )
  }
```

### Existing Actions (DO NOT BREAK)
- `SET_CURRENT_USER` - Sets the current user identity
- `CREATE_ITINERARY` - Auto-adds current user as organizer
- `SELECT_ITINERARY`
- `ADD_PARTICIPANT` - Includes joinedStops array
- `REMOVE_PARTICIPANT`
- `ADD_EXPENSE` - **ENHANCED**: Now includes stopId and enhanced participant tracking
- `UPDATE_EXPENSE` - **NEW**: For editing existing expenses
- `DELETE_EXPENSE` - **NEW**: For removing expenses with validation
- `ADD_ITINERARY_STOP`
- `UPDATE_ITINERARY_STOP`
- `ADD_TICKET`
- `UPDATE_TICKET_STATUS`
- `TOGGLE_STOP_PARTICIPATION` - Manages participant-stop relationships

## Modal Z-Index Hierarchy (CRITICAL - DO NOT CHANGE)
- Page overlay: `z-[9000]`
- Main modals: `z-[9998]`
- Add stop form: `z-[9999]`
- Provider comparison: `z-[10000]`
- Booking form: `z-[10001]`
- Edit form: `z-[10002]`

## Map Integration Points
- Click handlers in `MapClickHandler` component
- Conditional rendering based on `isModalOpen`
- Polyline rendering for route visualization
- Marker positioning and popup content