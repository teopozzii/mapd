# Expense Management System Redesign - Requirements

## Introduction

The current expense system lacks integration with the itinerary structure and participant management. This redesign will create a comprehensive expense management system that properly integrates with stops and participant participation, providing accurate cost tracking and splitting based on actual trip participation.

## Requirements

### Requirement 1: Stop-Based Expense Assignment

**User Story:** As a trip organizer, I want to assign expenses to specific stops in my itinerary, so that I can track costs per location and only split expenses among participants who are actually attending that stop.

#### Acceptance Criteria

1. WHEN adding a new expense THEN the system SHALL provide an option to assign it to a specific stop from the current itinerary
2. WHEN no stop is selected THEN the expense SHALL be treated as a general itinerary expense
3. WHEN a stop is selected THEN the system SHALL only show participants who have joined that stop as available for expense splitting
4. WHEN displaying expenses THEN the system SHALL clearly indicate which stop (if any) each expense is associated with
5. WHEN viewing stop details THEN the system SHALL show all expenses associated with that stop

### Requirement 2: Smart Participant Selection

**User Story:** As a trip organizer, I want the expense splitting to automatically filter participants based on stop attendance, so that I don't accidentally charge people for activities they're not participating in.

#### Acceptance Criteria

1. WHEN selecting a stop for an expense THEN the system SHALL automatically filter the participant list to only show those who joined that stop
2. WHEN no stop is selected THEN the system SHALL show all itinerary participants as available for splitting
3. WHEN a participant leaves a stop THEN the system SHALL flag any existing expenses for that stop that include them
4. WHEN adding participants to a stop THEN they SHALL become available for expense splitting on that stop's expenses
5. WHEN no participants have joined a selected stop THEN the system SHALL show a warning and suggest selecting different participants or making it a general expense

### Requirement 3: Enhanced Expense Data Structure

**User Story:** As a developer, I want the expense data structure to support stop associations and participant filtering, so that the system can properly track and display expense relationships.

#### Acceptance Criteria

1. WHEN creating an expense THEN the system SHALL store the associated stopId (if any)
2. WHEN creating an expense THEN the system SHALL store which specific participants are included in the split
3. WHEN creating an expense THEN the system SHALL store who paid for the expense
4. WHEN retrieving expenses THEN the system SHALL include stop and participant relationship data
5. WHEN updating stop participation THEN the system SHALL maintain referential integrity with existing expenses

### Requirement 4: Stop-Based Navigation and Filtering

**User Story:** As a trip participant, I want to navigate between different expense views (all expenses, or expenses for specific stops) using an intuitive interface, so that I can focus on the expenses relevant to my current context.

#### Acceptance Criteria

1. WHEN first accessing the expenses page THEN the system SHALL show a grid menu with boxes for "All Expenses" and each stop in the itinerary
2. WHEN clicking "All Expenses" box THEN the system SHALL navigate to a view showing all expenses grouped by stop (with a general section for non-stop expenses)
3. WHEN clicking a specific stop box THEN the system SHALL navigate to a view showing only expenses associated with that stop
4. WHEN viewing expenses (after selecting from menu) THEN the system SHALL show a dropdown at the top for quick switching between views
5. WHEN adding an expense from "All Expenses" view THEN the default stop selection SHALL be "No stop selected"
6. WHEN adding an expense from a specific stop view THEN the default stop selection SHALL be that stop
7. WHEN changing selection in the dropdown THEN the system SHALL immediately switch to show expenses for the selected context
8. WHEN displaying expenses THEN the system SHALL show which participants are included in each split and the per-person amount
9. WHEN viewing any expense view THEN the system SHALL show appropriate totals for the current context

### Requirement 5: Expense-Stop Integration

**User Story:** As a trip organizer, I want to see expense summaries when viewing stop details, so that I can understand the total cost of each location.

#### Acceptance Criteria

1. WHEN viewing a stop in the Maps page THEN the system SHALL show a summary of associated expenses
2. WHEN viewing stop details THEN the system SHALL provide a link to view all expenses for that stop
3. WHEN creating an expense from a stop context THEN the system SHALL pre-select that stop
4. WHEN deleting a stop THEN the system SHALL handle associated expenses appropriately (convert to general expenses or warn user)
5. WHEN viewing the dashboard THEN the system SHALL show expense breakdowns by stop

### Requirement 6: Participant Financial Summary

**User Story:** As a trip participant, I want to see a summary of all expenses I'm involved in and my total financial obligation, so that I can track my trip costs.

#### Acceptance Criteria

1. WHEN viewing the participants page THEN each participant SHALL show their total expense involvement
2. WHEN clicking on a participant THEN the system SHALL show all expenses they're included in
3. WHEN viewing participant details THEN the system SHALL show their total amount owed and amount paid
4. WHEN viewing participant details THEN the system SHALL break down expenses by stop
5. WHEN expenses change THEN participant totals SHALL update automatically

### Requirement 7: Expense Validation and Warnings

**User Story:** As a trip organizer, I want the system to warn me about potential issues with expense assignments, so that I can avoid mistakes in cost splitting.

#### Acceptance Criteria

1. WHEN assigning an expense to a stop with no participants THEN the system SHALL show a warning
2. WHEN a participant leaves a stop THEN the system SHALL warn about existing expenses that include them
3. WHEN splitting an expense THEN the system SHALL validate that at least one participant is selected
4. WHEN the expense amount doesn't divide evenly THEN the system SHALL handle rounding appropriately
5. WHEN deleting a participant THEN the system SHALL warn about their involvement in existing expenses

## Data Structure Changes Required

### Enhanced Expense Object
```javascript
{
  id: number,
  description: string,
  amount: number,
  category: string,
  date: string,
  stopId: number | null,           // NEW: Associated stop
  paidBy: number,                  // Participant ID who paid
  splitBetween: number[],          // Array of participant IDs
  createdAt: string,
  updatedAt: string
}
```

### Stop Enhancement
```javascript
{
  // ... existing stop fields
  totalExpenses: number,           // Calculated field
  expenseCount: number            // Calculated field
}
```

### Participant Enhancement
```javascript
{
  // ... existing participant fields
  totalOwed: number,              // Calculated field
  totalPaid: number,              // Calculated field
  expenseCount: number            // Calculated field
}
```

## Integration Points

1. **Maps Page**: Show expense summaries in stop details
2. **Participants Page**: Show financial summaries for each participant
3. **Dashboard**: Show expense breakdowns by stop
4. **Context Actions**: New actions for expense-stop relationships

## Success Criteria

1. Expenses can be assigned to specific stops
2. Participant selection is automatically filtered based on stop participation
3. Expense display is organized and informative
4. Financial summaries are accurate and helpful
5. System maintains data integrity when participants or stops change
6. User experience is intuitive and prevents common mistakes