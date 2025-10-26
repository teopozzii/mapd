# Expense Management System Redesign - Design Document

## Overview

This design document outlines the technical implementation for redesigning the expense management system to integrate with stops and participant management. The new system will provide intelligent participant filtering, stop-based expense organization, and comprehensive financial tracking.

## Architecture

### Component Architecture
```
Expenses.jsx (Enhanced)
├── ExpenseSelectionMenu.jsx (New) - Initial grid menu (like itinerary selection)
├── ExpenseViewPage.jsx (New) - Main expense viewing interface
│   ├── ExpenseViewDropdown.jsx (New) - Top dropdown for quick switching
│   ├── ExpenseForm.jsx (New)
│   │   ├── StopSelector.jsx (New)
│   │   └── ParticipantSelector.jsx (New)
│   ├── ExpenseList.jsx (New)
│   │   ├── AllExpensesView.jsx (New) - Grouped by stop
│   │   ├── StopExpensesView.jsx (New) - Single stop view
│   │   └── ExpenseItem.jsx (Enhanced)
│   └── ExpenseSummary.jsx (New)
```

### State Management Changes

#### TripContext Enhancements
```javascript
// New actions required
- ADD_EXPENSE (enhanced)
- UPDATE_EXPENSE (new)
- DELETE_EXPENSE (new)
- RECALCULATE_EXPENSE_TOTALS (new)
```

#### Enhanced Expense Data Flow
1. User selects expense view (All/Specific Stop) → Updates current context
2. User adds expense → Form defaults based on current view context
3. User selects stop (optional) → Filters available participants
4. User selects participants → Validates against stop participation
5. System calculates per-person amounts → Stores expense with relationships
6. System updates participant and stop totals → Triggers UI updates
7. View refreshes to show updated expenses in current context

## Components and Interfaces

### ExpenseForm Component
**Purpose**: Enhanced form for creating/editing expenses with stop and participant selection

**Props**:
```javascript
{
  expense?: Expense,           // For editing existing expense
  preSelectedStop?: Stop,      // When creating from stop context
  onSubmit: (expense) => void,
  onCancel: () => void
}
```

**Key Features**:
- Stop selection dropdown (optional)
- Smart participant filtering based on selected stop
- Real-time per-person amount calculation
- Validation warnings for edge cases

### StopSelector Component
**Purpose**: Dropdown for selecting which stop an expense is associated with

**Props**:
```javascript
{
  stops: Stop[],
  selectedStopId: number | null,
  onStopChange: (stopId: number | null) => void,
  allowNone: boolean
}
```

### ParticipantSelector Component
**Purpose**: Multi-select component for choosing which participants split an expense

**Props**:
```javascript
{
  participants: Participant[],
  selectedParticipantIds: number[],
  onParticipantChange: (participantIds: number[]) => void,
  paidBy: number | null,
  onPaidByChange: (participantId: number) => void
}
```

### ExpenseSelectionMenu Component
**Purpose**: Initial landing page with grid of expense view options (similar to itinerary selection)

**Props**:
```javascript
{
  stops: Stop[],
  onViewSelect: (view: 'all' | number) => void,
  expenseTotals: { [key: string]: number },  // For showing totals on boxes
  expenseCounts: { [key: string]: number }   // For showing counts on boxes
}
```

**Features**:
- Grid layout with "All Expenses" box and individual stop boxes
- Shows total amount and expense count for each option
- Visual styling similar to itinerary selection interface

### ExpenseViewDropdown Component
**Purpose**: Compact dropdown for quick switching between views when already viewing expenses

**Props**:
```javascript
{
  stops: Stop[],
  selectedView: 'all' | number,    // 'all' or stopId
  onViewChange: (view: 'all' | number) => void,
  showBackButton?: boolean         // Option to show "← Back to menu"
}
```

### AllExpensesView Component
**Purpose**: Shows all expenses grouped by stop (used when "All Expenses" is selected)

**Features**:
- Collapsible sections per stop
- "General Expenses" section for non-stop expenses
- Stop totals and participant counts
- Quick actions for each expense group

### StopExpensesView Component
**Purpose**: Shows expenses for a single selected stop

**Features**:
- Focused view of single stop's expenses
- Stop-specific totals and analytics
- Streamlined expense management for that stop

### ExpenseItem Component (Enhanced)
**Purpose**: Individual expense display with full relationship information

**Enhanced Display**:
- Stop association (if any)
- Participant list with per-person amounts
- Who paid indicator
- Edit/delete actions
- Visual indicators for warnings

## Data Models

### Enhanced Expense Model
```javascript
interface Expense {
  id: number
  description: string
  amount: number
  category: ExpenseCategory
  date: string
  stopId: number | null
  paidBy: number                    // Participant ID
  splitBetween: number[]           // Array of participant IDs
  perPersonAmount: number          // Calculated field
  createdAt: string
  updatedAt: string
}
```

### Calculated Fields
```javascript
// Stop totals
interface StopExpenseSummary {
  stopId: number
  totalAmount: number
  expenseCount: number
  participantCount: number
  averagePerPerson: number
}

// Participant totals
interface ParticipantExpenseSummary {
  participantId: number
  totalOwed: number
  totalPaid: number
  netBalance: number              // paid - owed
  expenseCount: number
}
```

## Error Handling

### Validation Rules
1. **Stop-Participant Consistency**: If stop is selected, at least one participant must have joined that stop
2. **Minimum Participants**: At least one participant must be selected for splitting
3. **Paid By Validation**: The person who paid must be included in the split (or system should ask)
4. **Amount Validation**: Amount must be positive and reasonable

### Warning Scenarios
1. **No Stop Participants**: Selected stop has no participants who joined
2. **Uneven Split**: Amount doesn't divide evenly among participants
3. **Participant Removal**: Removing participant who has existing expense involvement
4. **Stop Deletion**: Deleting stop with associated expenses

### Error Recovery
- Graceful degradation when data relationships are broken
- Automatic recalculation when participant/stop data changes
- User-friendly error messages with suggested actions

## Testing Strategy

### Unit Tests
- Expense calculation logic
- Participant filtering based on stop selection
- Data validation functions
- State management actions

### Integration Tests
- Form submission with various participant/stop combinations
- Expense display with different grouping scenarios
- Cross-component data flow (Maps → Expenses, Participants → Expenses)

### User Acceptance Tests
- Complete expense creation workflow
- Expense editing and deletion
- Participant and stop relationship changes
- Financial summary accuracy

## Performance Considerations

### Optimization Strategies
1. **Memoized Calculations**: Cache expensive calculations (totals, per-person amounts)
2. **Lazy Loading**: Load expense details only when needed
3. **Efficient Filtering**: Optimize participant filtering logic
4. **Batch Updates**: Group related state updates

### Scalability Considerations
- Efficient data structures for large numbers of expenses
- Pagination for expense lists if needed
- Optimized re-rendering when data changes

## Migration Strategy

### Data Migration
1. **Existing Expenses**: Add default values for new fields (stopId: null, proper splitBetween arrays)
2. **Backward Compatibility**: Ensure existing expense display still works during transition
3. **Gradual Enhancement**: Roll out features incrementally

### User Experience Migration
1. **Feature Flags**: Allow toggling between old and new expense systems
2. **User Education**: Clear indicators of new functionality
3. **Fallback Handling**: Graceful handling of legacy data

## Integration Points

### Maps Page Integration
- Add expense summary to stop details modal
- "Add Expense" button in stop context pre-selects that stop
- Show total expenses per stop in itinerary list

### Participants Page Integration
- Show financial summary for each participant
- Expense breakdown in participant detail modal
- Visual indicators for participants with expense involvement

### Dashboard Integration
- Expense breakdown by stop in overview
- Top spending categories per stop
- Participant balance summaries

## Security Considerations

### Data Validation
- Server-side validation of all expense data
- Sanitization of user inputs
- Validation of participant-stop relationships

### Access Control
- Users can only modify expenses in their own itineraries
- Proper authorization checks for expense operations
- Audit trail for expense modifications

## Future Enhancements

### Phase 2 Features
- Expense receipt attachments
- Currency conversion support
- Expense approval workflows
- Integration with payment systems

### Advanced Features
- Expense templates for common items
- Automatic expense splitting suggestions
- Integration with external expense tracking apps
- Real-time expense notifications