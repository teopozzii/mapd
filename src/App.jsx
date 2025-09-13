import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Expenses from './pages/Expenses'
import Maps from './pages/Maps'
import Participants from './pages/Participants'
import { TripProvider } from './context/TripContext'

function App() {
  return (
    <TripProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/maps" element={<Maps />} />
              <Route path="/participants" element={<Participants />} />
            </Routes>
          </main>
        </div>
      </Router>
    </TripProvider>
  )
}

export default App