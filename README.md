# Trip Manager App

A comprehensive web application for managing trips with expense tracking, interactive maps, itinerary planning, transportation ticket management, and participant coordination.

## Features

### 🏠 Dashboard
- Trip overview with key statistics
- Recent expenses and upcoming stops
- Participant count and ticket status

### 💰 Expense Management
- Add and track expenses by category
- Split expenses between participants
- Real-time expense totals and history

### 🗺️ Maps & Itinerary
- Interactive map with stop markers
- Add stops with coordinates and details
- **Transportation Ticket Management** (Key Feature):
  - Compare different transportation providers
  - View prices, duration, and ratings
  - Book and store tickets for each itinerary step
  - Track ticket purchase status
  - Support for flights, trains, buses, and car rentals

### 👥 Participants
- Add and manage trip participants
- Assign different roles (participant, organizer, guide)
- Track which participants join specific stops
- Contact information management

## Technology Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Maps**: React Leaflet with OpenStreetMap
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **State Management**: React Context + useReducer

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

## Key Transportation Features

The app includes a sophisticated ticket management system:

1. **Provider Comparison**: Compare multiple transportation options with pricing and duration
2. **Booking Integration**: Select providers and add ticket details
3. **Status Tracking**: Mark tickets as purchased or pending
4. **Multi-modal Support**: Handle flights, trains, buses, and car rentals
5. **Stop Integration**: Each itinerary stop can have multiple transportation options

## Usage

1. **Start by adding participants** to your trip
2. **Plan your itinerary** by adding stops on the map
3. **For each stop**, click to open the ticket manager and compare transportation options
4. **Book tickets** by selecting providers and confirming details
5. **Track expenses** throughout your trip
6. **Monitor progress** from the dashboard

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx
│   └── TicketManager.jsx    # Core ticket management component
├── context/
│   └── TripContext.jsx      # Global state management
├── pages/
│   ├── Dashboard.jsx
│   ├── Expenses.jsx
│   ├── Maps.jsx            # Maps with itinerary planning
│   └── Participants.jsx
├── App.jsx
└── main.jsx
```

## Future Enhancements

- Real transportation API integration
- Payment processing
- Offline map support
- Mobile app version
- Group chat functionality
- Document storage for tickets and reservations