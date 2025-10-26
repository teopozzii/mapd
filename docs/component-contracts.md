# Component Contracts

## UserSetup.jsx - User Identity Component

### Props Contract
No props - manages user setup flow

### Internal State
- `name`: string - User's name input

### Dependencies
- Must use `useTrip` for dispatching SET_CURRENT_USER
- Renders full-screen until user is set

## App.jsx - Main Application Container

### User Flow
1. Check if `state.currentUser` exists
2. If not, render `UserSetup`
3. If yes, render main application with routing

### Dependencies
- `UserSetup` component for initial user setup
- All page components for main application

## TripContext.jsx - Central State Manager

### Exports
- `TripProvider` - Context provider component
- `useTrip` - Hook for accessing state and dispatch

### State Contract
```javascript
{
  currentUser: {
    id: number,
    name: string,
    createdAt: string
  } | null,
  itineraries: Array<Itinerary>,
  currentItineraryId: number | null,
  participants: Array<Participant>,  // Legacy
  expenses: Array<Expense>,          // Legacy
  itinerary: Array<Stop>,           // Legacy
  tickets: Array<Ticket>            // Legacy
}

// Participant structure:
{
  id: number,
  name: string,
  email: string,
  phone: string,
  role: 'organizer' | 'guide' | 'participant',
  joinedStops: Array<number> // Stop IDs this participant has joined
}
```

### Action Contract
All actions must follow the pattern of updating both legacy and itinerary-specific state.

## Pages Contract

### Common Pattern (ALL PAGES MUST FOLLOW)
```javascript
const PageComponent = () => {
  const { state, dispatch } = useTrip()
  const { itineraries, currentItineraryId } = state
  
  // REQUIRED: Check for itinerary selection
  if (!currentItineraryId) {
    return <ItinerarySelectionInterface />
  }
  
  // Page-specific content
  return <PageContent />
}
```

### Required Props/State
- Must destructure `itineraries` and `currentItineraryId`
- Must handle no-itinerary-selected state
- Must provide "Back to itineraries" navigation

## TicketManager.jsx - Complex Modal Component

### Props Contract
```javascript
{
  stop: {
    id: number,
    name: string,
    description: string,
    date: string,
    time: string,
    latitude: number,
    longitude: number
  },
  onClose: () => void
}
```

### Internal State
- `activeTab`: 'details' | 'tickets'
- `showTicketForm`: boolean
- `showProviders`: boolean
- `showEditForm`: boolean

### Dependencies
- Must use `useTrip` for state management
- Must maintain z-index hierarchy
- Must handle both Details and Tickets tabs

## Maps.jsx - Interactive Map Component

### Key State
```javascript
{
  showStopForm: boolean,
  selectedStop: Stop | null,
  hoverPosition: LatLng | null,
  showCreateItinerary: boolean
}
```

### Critical Functions
- `handleMapClick(latlng)` - Converts map clicks to stop creation
- `handleMouseMove(latlng)` - Updates hover marker
- `sortStops(stops)` - Chronological sorting with past/future separation

### Map Dependencies
- Leaflet components: MapContainer, TileLayer, Marker, Popup, Polyline
- MapClickHandler custom component
- Conditional rendering based on modal state

## Modal System Contract

### Required Structure
```javascript
{showModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[LEVEL]">
    <div className="bg-white rounded-lg w-full max-w-md">
      <div className="p-6 border-b">
        <div className="flex justify-between items-center">
          <h3>Modal Title</h3>
          <button onClick={onClose}>
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>
      <div className="p-6">
        {/* Modal content */}
      </div>
    </div>
  </div>
)}
```

### Z-Index Levels (NEVER CHANGE)
- 9000: Page overlay
- 9998: Primary modals
- 9999: Secondary modals
- 10000+: Nested modals

## Form Patterns

### Standard Form State
```javascript
const [formData, setFormData] = useState({
  field1: '',
  field2: '',
  // ... other fields
})

const handleSubmit = (e) => {
  e.preventDefault()
  dispatch({
    type: 'ACTION_TYPE',
    payload: formData
  })
  // Reset form
  setFormData(initialState)
  setShowForm(false)
}
```

### Input Pattern
```javascript
<input
  type="text"
  required
  value={formData.fieldName}
  onChange={(e) => setFormData({ ...formData, fieldName: e.target.value })}
  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
/>
```

## Date Handling Contract

### Date Sorting Function
```javascript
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
  futureStops.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
  pastStops.sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`))
  
  return { futureStops, pastStops }
}
```

## Styling Contracts

### Tailwind Class Patterns
- Buttons: `bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700`
- Forms: `w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`
- Cards: `bg-white rounded-lg shadow-md p-6`
- Past items: `bg-gray-50 border-gray-300` with muted text colors

### Icon Usage
- Import from 'lucide-react'
- Standard size: `h-4 w-4` or `h-5 w-5`
- Colors match context (blue for active, gray for inactive, red for warnings)
## 
Participants.jsx - People Management Page

### Key State
```javascript
{
  showForm: boolean,
  formData: ParticipantForm,
  showParticipantsModal: boolean,
  selectedStopId: number | null,
  selectedParticipant: Participant | null
}
```

### Critical Functions
- `toggleStopParticipation(participantId, stopId)` - Manages participant-stop relationships
- `isParticipantJoined(participant, stopId)` - Checks if participant joined a stop
- `getCurrentUserParticipation(stopId)` - Checks current user's participation
- `sortStops(stops)` - Chronological sorting (same logic as Maps page)
- `getParticipantStops(participant)` - Gets participant's joined stops in chronological order

### UI Features
- **Left Panel**: Clickable participant cards showing joined stop count
- **Right Panel**: Chronologically sorted stops with participation controls
- **Participant Detail Modal**: Shows contact info and chronological list of joined stops
- **Stop Management Modal**: Manage all participants for a specific stop

### Dependencies
- Must handle itinerary selection like other pages
- Must use proper participant data structure with joinedStops array
- Must maintain chronological sorting consistency with Maps page

### CRITICAL: Date Sorting Must Be Consistent
The `sortStops` function must match exactly with Maps.jsx to ensure consistent ordering across the app.## Expens
es.jsx - Enhanced Financial Management Page

### Key State (IMPLEMENTED)
```javascript
{
  viewMode: 'menu' | 'expenses',    // Whether showing selection menu or expense view
  selectedView: 'all' | 'general' | number, // Current view ('all', 'general', or stopId)
  showForm: boolean,
  editingExpense: Expense | null,   // For editing mode
}

// Enhanced Expense Data Structure (IMPLEMENTED)
{
  id: number,
  description: string,
  amount: number,
  category: string,
  date: string,
  stopId: number | null,            // Associated stop
  paidBy: number | null,            // Who paid (participant ID)
  splitBetween: Array<number>,      // Participant IDs in split
  perPersonAmount: number,          // Calculated field
  createdAt: string,                // Creation timestamp
  updatedAt: string                 // Last update timestamp
}
```

### Critical Functions (IMPLEMENTED)
- `handleViewSelect(view)` - Navigates from menu to expense view
- `handleViewChange(view)` - Switches between expense views via dropdown
- `handleAddExpense()` - Opens form with context-aware defaults
- `handleEditExpense(expense)` - Opens form in edit mode
- `handleDeleteExpense(expenseId)` - Deletes expense with confirmation
- `getPreSelectedStopId()` - Returns stop ID based on current view context

### Utility Functions (IMPLEMENTED)
- `calculatePerPersonAmount(amount, participants)` - Real-time calculation
- `validateExpense(expense, participants)` - Comprehensive validation
- `groupExpensesByStop(expenses, stops)` - Groups expenses by stop
- `calculateParticipantTotals(participantId, expenses)` - Financial summaries
- `calculateStopTotals(stopId, expenses, participants)` - Stop financial summaries
- `getExpensesForView(expenses, view)` - Filters expenses for current view

### Enhanced Features (IMPLEMENTED)
- **Two-tier navigation**: 
  - Initial grid menu (like itinerary selection) with expense totals per stop
  - Compact dropdown for quick switching when viewing expenses
- **Context-aware forms**: Expense form defaults based on current view (All = no stop, Stop = that stop)
- **Smart participant filtering**: Only show participants who joined selected stop
- **Dual view modes**: "All Expenses" (grouped by stop) vs "Single Stop" (focused view)
- **Real-time calculations**: Per-person amounts calculated and displayed instantly
- **Comprehensive validation**: Prevents invalid participant-stop combinations with helpful warnings
- **Enhanced expense display**: Shows participant splits, who paid, warnings for edge cases
- **Financial summaries**: Per-participant and per-stop totals with detailed breakdowns

### Integration Points
- **Maps Page**: Show expense summaries in stop details
- **Participants Page**: Display financial information per participant
- **Dashboard**: Expense analytics and breakdowns

### Data Relationships (CRITICAL)
- Expenses → Stops: Optional relationship via stopId
- Expenses → Participants: Required relationship via splitBetween array
- Stop participation must be validated against expense participation
- Referential integrity must be maintained when participants/stops change

### Validation Rules (MUST IMPLEMENT)
1. If stopId is selected, at least one participant in splitBetween must have joined that stop
2. paidBy participant must be included in splitBetween (or system should ask)
3. splitBetween array must contain at least one participant
4. Amount must be positive and reasonable
5. Stop and participant references must be valid
##
 ParticipantSelector.jsx - Enhanced Expense Participant Selection

### Key Features
- **Flexible Payment Model**: The person who paid can be separate from those who bear the cost
- **Smart Calculations**: Real-time per-person amount calculations
- **Visual Indicators**: Clear display of who paid vs who owes money
- **Validation**: Prevents invalid selections while allowing flexible payment scenarios

### Props Contract
```javascript
{
  participants: Object[],           // Available participants
  selectedParticipantIds: number[], // IDs of participants splitting the cost
  onParticipantChange: function,    // Callback for participant selection changes
  paidBy: number,                   // ID of participant who paid
  onPaidByChange: function,         // Callback for payer selection changes
  amount: number,                   // Total expense amount
  showCalculations: boolean         // Whether to show calculation breakdown
}
```

### Payment Scenarios Supported
1. **Standard Split**: Payer is included in the cost split
2. **Paying for Others**: Payer covers expense entirely for other participants
3. **Mixed Scenarios**: Any combination of payer and cost bearers

### Visual Feedback
- Blue info message when payer is covering expense for others
- Real-time calculation display showing per-person amounts
- Clear distinction between "who paid" and "split between" sections