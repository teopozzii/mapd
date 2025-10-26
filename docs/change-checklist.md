# Change Checklist

## Before Making ANY Code Change

### 1. Impact Assessment
- [ ] Which components will this change affect?
- [ ] Does this change the state shape in TripContext?
- [ ] Does this affect the multi-itinerary system?
- [ ] Will this break existing modal interactions?
- [ ] Does this change date handling or sorting logic?

### 2. Cross-Component Dependencies
- [ ] Check if other pages use similar patterns
- [ ] Verify Context actions remain consistent
- [ ] Ensure modal z-index hierarchy is maintained
- [ ] Confirm backward compatibility is preserved

## State Changes Checklist

### When Modifying TripContext.jsx
- [ ] Update both legacy and itinerary-specific state
- [ ] Maintain action pattern consistency
- [ ] Test with multiple itineraries
- [ ] Verify no-itinerary-selected state still works
- [ ] Update `docs/architecture.md` if state shape changes

### When Adding New Context Actions
```javascript
// Template to follow:
case 'NEW_ACTION':
  if (!state.currentItineraryId) return state
  return {
    ...state,
    legacyField: newValue,
    itineraries: state.itineraries.map(it =>
      it.id === state.currentItineraryId
        ? { ...it, field: newValue }
        : it
    )
  }
```
- [ ] Follow the template above
- [ ] Add to `docs/architecture.md` action list
- [ ] Test with no itinerary selected
- [ ] Test with multiple itineraries
- [ ] **NEW**: For expense actions, validate stop-participant relationships

## UI Changes Checklist

### When Adding New Modals
- [ ] Use correct z-index from hierarchy
- [ ] Follow modal structure contract
- [ ] Add to `isModalOpen` logic if it should hide the map
- [ ] Test modal stacking (open multiple modals)
- [ ] Update `docs/component-contracts.md`

### When Modifying Existing Components
- [ ] Check if component is used elsewhere
- [ ] Verify props contract hasn't changed
- [ ] Test in different itinerary states
- [ ] Ensure responsive design still works
- [ ] **NEW**: For expense-related changes, verify stop-participant data integrity

## Page Changes Checklist

### When Modifying Any Page Component
- [ ] Verify itinerary selection logic still works
- [ ] Test "Back to itineraries" navigation
- [ ] Check page works with empty itinerary
- [ ] Test page works with multiple itineraries
- [ ] Verify consistent styling with other pages

### When Adding New Pages
- [ ] Follow the page contract pattern
- [ ] Add itinerary selection interface
- [ ] Add to navigation in App.jsx and Navbar.jsx
- [ ] Add to `docs/architecture.md` dependency map
- [ ] Create entry in `docs/component-contracts.md`

## Map Changes Checklist

### When Modifying Maps.jsx
- [ ] Test click-to-add functionality
- [ ] Verify hover marker still works
- [ ] Check polyline connections
- [ ] Test modal hiding behavior
- [ ] Verify stop sorting (past/future)
- [ ] Test with empty itinerary

### When Modifying TicketManager.jsx
- [ ] Test both Details and Tickets tabs
- [ ] Verify edit functionality works
- [ ] Check provider comparison flow
- [ ] Test ticket booking workflow
- [ ] Verify modal z-index hierarchy

## Form Changes Checklist

### When Adding New Form Fields
- [ ] Add to component state object
- [ ] Add input with proper onChange handler
- [ ] Add to form submission logic
- [ ] Add to Context action if needed
- [ ] Test form validation
- [ ] Test form reset after submission

### When Modifying Existing Forms
- [ ] Check if form pattern is used elsewhere
- [ ] Verify validation still works
- [ ] Test form submission
- [ ] Test form cancellation/reset

## Testing Checklist

### After ANY Change
- [ ] App starts without errors (`npm run dev`)
- [ ] Can create new itinerary
- [ ] Can switch between itineraries
- [ ] Can add stops to map
- [ ] Can open stop details/tickets
- [ ] Can add expenses (with stop selection)
- [ ] Can add participants
- [ ] Dashboard shows correct data
- [ ] Past/future stops display correctly
- [ ] All modals open and close properly
- [ ] **NEW**: Expense-stop-participant relationships work correctly
- [ ] **NEW**: Financial summaries calculate properly

### Cross-Browser Testing (When Possible)
- [ ] Chrome/Safari/Firefox
- [ ] Mobile responsive design
- [ ] Map interactions work on touch devices

## Documentation Update Checklist

### After Making Changes
- [ ] Update `docs/log.md` with technical details
- [ ] Update `docs/guide.md` with user-facing changes
- [ ] Update `docs/architecture.md` if structure changed
- [ ] Update `docs/component-contracts.md` if contracts changed
- [ ] Update this checklist if new patterns emerge

### Git Commit Checklist
- [ ] Descriptive commit message
- [ ] Include what was changed and why
- [ ] Reference any issues or features
- [ ] Documentation updates included in same commit

## Emergency Rollback

### If Something Breaks
1. Check git status: `git status`
2. See recent changes: `git diff`
3. Rollback if needed: `git checkout -- filename.jsx`
4. Or revert commit: `git revert HEAD`

### Common Break Points
- TripContext state shape changes
- Modal z-index conflicts
- Missing itinerary selection checks
- Broken Context action patterns
- Map rendering issues