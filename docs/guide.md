# Your Personal Trip Manager App Guide

## Getting Started (The Basics)

### Do You Have Node.js?
Check if you have Node.js installed:
```bash
node --version
npm --version
```

If not, download from [nodejs.org](https://nodejs.org) - get the LTS version.

### Running Your App
1. Open terminal/command prompt in your project folder
2. Install everything: `npm install`
3. Start the app: `npm run dev`
4. Open your browser to the URL it shows (usually `http://localhost:5173`)
5. **First time**: Enter your name - you'll be the organizer of all trips you create

**That's it!** The app should open and you can click around.

## What Each File Does (Simple Explanation)

```
src/
├── App.jsx              # The main container - holds everything together
├── main.jsx             # Starting point - you rarely need to touch this
├── index.css            # Styles and colors
├── components/
│   ├── Navbar.jsx       # The top navigation bar
│   └── TicketManager.jsx # The popup when you click a stop (complex!)
├── context/
│   └── TripContext.jsx  # Stores all your data (trips, stops, etc.)
└── pages/
    ├── Dashboard.jsx    # The overview page with stats
    ├── Maps.jsx         # The map page (most complex!)
    ├── Expenses.jsx     # Money tracking page
    └── Participants.jsx # People management page
```

## Understanding React (What You Need to Know)

### Components = Building Blocks
Think of each `.jsx` file as a LEGO block. You can:
- Use them in other components
- Pass data to them (called "props")
- Make them show different things based on conditions

### State = Memory
When you see `useState`, it's like giving a component memory:
```javascript
const [showForm, setShowForm] = useState(false)
// showForm remembers if a form should be visible
// setShowForm is how you change it
```

### Events = User Actions
When you see `onClick={() => doSomething()}`, it means "when user clicks, do something."

## Making Changes Safely

### Rule #1: Copy and Modify
Don't write from scratch. Find something similar and copy it:
- Want a new button? Copy an existing button
- Want a new form field? Copy an existing field
- Want a new page? Copy an existing page

### Rule #2: Change One Thing at a Time
1. Make a small change
2. Save the file
3. Check if it works in the browser
4. If it works, make the next change
5. If it breaks, undo and try again

### Rule #3: Use console.log() to Debug
Add `console.log("Hello!")` anywhere in your code to see what's happening:
```javascript
const handleClick = () => {
  console.log("Button was clicked!")
  // your code here
}
```
Then check the browser console (F12 → Console tab).

## Common Tasks You Might Want to Do

### Adding a New Input Field to a Form
1. Find the form (look for `<form>` or `<input>` tags)
2. Find the state object (usually near the top of the component)
3. Add your field to the state:
   ```javascript
   const [formData, setFormData] = useState({
     name: '',
     description: '',
     yourNewField: ''  // Add this line
   })
   ```
4. Copy an existing input and change the names:
   ```javascript
   <input
     value={formData.yourNewField}
     onChange={(e) => setFormData({ ...formData, yourNewField: e.target.value })}
   />
   ```

### Changing Colors or Styles
Look for `className="..."` and change the Tailwind classes:
- `bg-blue-600` = blue background
- `text-red-500` = red text
- `p-4` = padding
- `rounded-lg` = rounded corners

Reference: [tailwindcss.com](https://tailwindcss.com)

### Adding a New Page
1. Copy an existing page file (like `Dashboard.jsx`)
2. Rename it and change the content
3. Add it to `App.jsx` (copy the pattern you see there)
4. Add a link in `Navbar.jsx`

## When Things Break

### App Won't Start
Try this magic fix:
```bash
rm -rf node_modules
npm install
npm run dev
```

### White/Blank Screen
1. Check the browser console (F12 → Console)
2. Look for red error messages
3. Usually it's a typo or missing comma

### Map Not Showing
The map is tricky. Common issues:
- Missing height on the map container
- Leaflet CSS not loaded
- JavaScript errors breaking the page

### Changes Not Showing
1. Make sure you saved the file
2. Check if the development server is still running
3. Try refreshing the browser

## Understanding Your App's Special Features

### Multiple Itineraries
Your app can handle multiple trips. Each trip has its own:
- Stops on the map
- Expenses
- Participants
- Tickets

### The Map Magic
- Click anywhere on the map to add a stop
- The gray marker follows your mouse
- Stops are connected with dashed lines
- Past stops are grayed out

### The Ticket System (Most Complex Part)
When you click a stop, you get a popup with two tabs:
- **Details**: Edit the stop info
- **Tickets**: Compare and book transportation

This is the most complex part of your app - it compares fake airline/train prices.

### The Participants System
- **You're always included**: When you create an itinerary, you're automatically added as the organizer
- **Managing participation**: In the Participants page, each stop shows:
  - A button to join/leave the stop yourself
  - A "View All" button to manage other participants
- **Adding others**: Use the "Add Participant" button to invite others to your trip
- **Participant details**: Click on any participant in the left panel to see:
  - Their contact information
  - All stops they've joined (in chronological order)
  - Past vs. future stops with visual indicators
  - **NEW**: Financial summary showing expenses they're involved in

### The Enhanced Expense System (IMPLEMENTED)
- **Two-level navigation**: 
  - **Landing menu**: Grid of boxes showing "All Expenses" and each stop with totals (like itinerary selection)
  - **Quick dropdown**: When viewing expenses, use the dropdown at the top to switch between views
- **Context-aware adding**: 
  - From "All Expenses": New expenses default to "No stop selected"
  - From a specific stop: New expenses default to that stop
- **Smart participant selection**: If you select a stop, only participants who joined that stop can be included in the expense
- **Dual view modes**: 
  - "All Expenses": See everything grouped by stop with collapsible sections
  - "Single Stop": Focus on just one stop's expenses with detailed breakdown
- **Real-time calculations**: The system shows per-person amounts as you select participants
- **Comprehensive validation**: Helpful warnings prevent common mistakes
- **Enhanced display**: Each expense shows who paid, who it's split between, and per-person amounts
- **Financial tracking**: See totals per stop and per participant with detailed breakdowns

## Getting Help

### Error Messages
1. Copy the exact error message
2. Search Google for: "react [your error message]"
3. Look for Stack Overflow answers

### Learning Resources
- [React documentation](https://react.dev) - official guide
- [Tailwind CSS](https://tailwindcss.com) - for styling
- [MDN Web Docs](https://developer.mozilla.org) - for JavaScript basics

### What to Ask
Instead of "it's broken," ask specific questions:
- "How do I add a new field to the expense form?"
- "Why is my button not changing color?"
- "How do I make a new page show up in the navigation?"

## Ideas for New Features (When You're Ready)

### Easy Additions
- Add weather info to stops
- Add photos to stops
- Change the color scheme
- Add more expense categories

### Medium Difficulty
- Export itinerary to PDF
- Add budget tracking
- Email itinerary to participants

### Advanced (Maybe Later)
- Real flight price APIs
- User accounts and login
- Share itineraries with friends
- Mobile app version

## Remember
- **It's okay to break things** - you can always undo changes
- **Copy existing code** - don't reinvent the wheel
- **Make small changes** - easier to debug
- **Ask specific questions** - you'll get better help
- **Have fun!** - you built something pretty cool

Your app is actually quite sophisticated - it handles complex map interactions, multiple data types, and has a nice user interface. You should be proud of what you've created!