// Expense calculation and validation utilities

/**
 * Calculate per-person amount for an expense
 * @param {number} amount - Total expense amount
 * @param {number[]} participantIds - Array of participant IDs splitting the expense
 * @returns {number} Per-person amount (rounded to 2 decimal places)
 */
export const calculatePerPersonAmount = (amount, participantIds) => {
  if (!participantIds || participantIds.length === 0) return parseFloat(amount)
  return Math.round((parseFloat(amount) / participantIds.length) * 100) / 100
}

/**
 * Get participants who have joined a specific stop
 * @param {Object[]} participants - Array of all participants
 * @param {number} stopId - ID of the stop
 * @returns {Object[]} Filtered participants who joined the stop
 */
export const getParticipantsForStop = (participants, stopId) => {
  if (!stopId) return participants
  return participants.filter(participant => 
    participant.joinedStops && participant.joinedStops.includes(stopId)
  )
}

/**
 * Validate expense data for stop-participant relationships
 * @param {Object} expense - Expense object to validate
 * @param {Object[]} participants - Array of all participants
 * @returns {Object} Validation result with isValid and errors
 */
export const validateExpense = (expense, participants) => {
  const errors = []
  
  // Check if amount is valid
  if (!expense.amount || parseFloat(expense.amount) <= 0) {
    errors.push('Amount must be greater than 0')
  }
  
  // Check if at least one participant is selected
  if (!expense.splitBetween || expense.splitBetween.length === 0) {
    errors.push('At least one participant must be selected')
  }
  
  // Note: We allow paidBy to be separate from splitBetween
  // This enables scenarios where someone pays for others without bearing the cost themselves
  
  // If stop is selected, validate participant-stop relationships
  if (expense.stopId && expense.splitBetween) {
    const stopParticipants = getParticipantsForStop(participants, expense.stopId)
    const stopParticipantIds = stopParticipants.map(p => p.id)
    
    const invalidParticipants = expense.splitBetween.filter(
      participantId => !stopParticipantIds.includes(participantId)
    )
    
    if (invalidParticipants.length > 0) {
      errors.push('Some selected participants have not joined this stop')
    }
    
    if (stopParticipants.length === 0) {
      errors.push('Selected stop has no participants who have joined it')
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Group expenses by stop
 * @param {Object[]} expenses - Array of expenses
 * @param {Object[]} stops - Array of stops for reference
 * @returns {Object} Grouped expenses with stop information
 */
export const groupExpensesByStop = (expenses, stops) => {
  const grouped = {
    general: [], // Expenses with no stop
    stops: {}    // Expenses grouped by stop
  }
  
  expenses.forEach(expense => {
    if (!expense.stopId) {
      grouped.general.push(expense)
    } else {
      if (!grouped.stops[expense.stopId]) {
        const stop = stops.find(s => s.id === expense.stopId)
        grouped.stops[expense.stopId] = {
          stop,
          expenses: []
        }
      }
      grouped.stops[expense.stopId].expenses.push(expense)
    }
  })
  
  return grouped
}

/**
 * Calculate expense totals for a participant
 * @param {number} participantId - ID of the participant
 * @param {Object[]} expenses - Array of all expenses
 * @returns {Object} Financial summary for the participant
 */
export const calculateParticipantTotals = (participantId, expenses) => {
  let totalOwed = 0
  let totalPaid = 0
  let expenseCount = 0
  
  expenses.forEach(expense => {
    // Check if participant owes money for this expense
    if (expense.splitBetween && expense.splitBetween.includes(participantId)) {
      totalOwed += expense.perPersonAmount || 0
      expenseCount++
    }
    
    // Check if participant paid for this expense
    if (expense.paidBy === participantId) {
      totalPaid += parseFloat(expense.amount) || 0
    }
  })
  
  return {
    totalOwed: Math.round(totalOwed * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    netBalance: Math.round((totalPaid - totalOwed) * 100) / 100,
    expenseCount
  }
}

/**
 * Calculate expense totals for a stop
 * @param {number} stopId - ID of the stop
 * @param {Object[]} expenses - Array of all expenses
 * @param {Object[]} participants - Array of all participants
 * @returns {Object} Financial summary for the stop
 */
export const calculateStopTotals = (stopId, expenses, participants) => {
  const stopExpenses = expenses.filter(expense => expense.stopId === stopId)
  
  const totalAmount = stopExpenses.reduce((sum, expense) => 
    sum + (parseFloat(expense.amount) || 0), 0
  )
  
  const expenseCount = stopExpenses.length
  
  // Get unique participants involved in stop expenses
  const involvedParticipantIds = new Set()
  stopExpenses.forEach(expense => {
    if (expense.splitBetween) {
      expense.splitBetween.forEach(id => involvedParticipantIds.add(id))
    }
  })
  
  const participantCount = involvedParticipantIds.size
  const averagePerPerson = participantCount > 0 ? totalAmount / participantCount : 0
  
  return {
    totalAmount: Math.round(totalAmount * 100) / 100,
    expenseCount,
    participantCount,
    averagePerPerson: Math.round(averagePerPerson * 100) / 100
  }
}

/**
 * Get expenses for a specific view (all or stop-specific)
 * @param {Object[]} expenses - Array of all expenses
 * @param {string|number} view - 'all' or stopId
 * @returns {Object[]} Filtered expenses
 */
export const getExpensesForView = (expenses, view) => {
  if (view === 'all') return expenses
  return expenses.filter(expense => expense.stopId === view)
}

/**
 * Calculate expense counts and totals for menu display
 * @param {Object[]} expenses - Array of all expenses
 * @param {Object[]} stops - Array of stops
 * @returns {Object} Counts and totals for menu display
 */
export const calculateMenuStats = (expenses, stops) => {
  const stats = {
    all: {
      count: expenses.length,
      total: expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
    }
  }
  
  stops.forEach(stop => {
    const stopExpenses = expenses.filter(exp => exp.stopId === stop.id)
    stats[stop.id] = {
      count: stopExpenses.length,
      total: stopExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
    }
  })
  
  // Add general expenses (no stop)
  const generalExpenses = expenses.filter(exp => !exp.stopId)
  stats.general = {
    count: generalExpenses.length,
    total: generalExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
  }
  
  return stats
}

/**
 * Get total expense amount for a participant (what they owe)
 * @param {Object[]} expenses - Array of all expenses
 * @param {number} participantId - ID of the participant
 * @returns {number} Total amount the participant owes
 */
export const getParticipantExpenseTotal = (expenses, participantId) => {
  return expenses.reduce((total, expense) => {
    if (expense.splitBetween && expense.splitBetween.includes(participantId)) {
      return total + (expense.perPersonAmount || 0)
    }
    return total
  }, 0)
}

/**
 * Calculate participant balance (what they paid minus what they owe)
 * @param {Object[]} expenses - Array of all expenses
 * @param {Object[]} participants - Array of all participants (for reference)
 * @param {number} participantId - ID of the participant
 * @returns {number} Net balance (positive = they are owed money, negative = they owe money)
 */
export const getParticipantBalance = (expenses, participants, participantId) => {
  let totalPaid = 0
  let totalOwed = 0
  
  expenses.forEach(expense => {
    // What they paid
    if (expense.paidBy === participantId) {
      totalPaid += parseFloat(expense.amount) || 0
    }
    
    // What they owe
    if (expense.splitBetween && expense.splitBetween.includes(participantId)) {
      totalOwed += expense.perPersonAmount || 0
    }
  })
  
  return Math.round((totalPaid - totalOwed) * 100) / 100
}

/**
 * Get all expenses that involve a participant (either paid by them or split with them)
 * @param {Object[]} expenses - Array of all expenses
 * @param {number} participantId - ID of the participant
 * @returns {Object[]} Expenses involving the participant
 */
export const getParticipantExpenses = (expenses, participantId) => {
  return expenses.filter(expense => 
    expense.paidBy === participantId || 
    (expense.splitBetween && expense.splitBetween.includes(participantId))
  ).sort((a, b) => new Date(b.date) - new Date(a.date)) // Most recent first
}

/**
 * Get expenses for a specific stop
 * @param {Object[]} expenses - Array of all expenses
 * @param {number} stopId - ID of the stop
 * @returns {Object[]} Expenses for the stop
 */
export const getStopExpenses = (expenses, stopId) => {
  return expenses.filter(expense => expense.stopId === stopId)
}

/**
 * Get total expense amount for a stop
 * @param {Object[]} expenses - Array of all expenses
 * @param {number} stopId - ID of the stop
 * @returns {number} Total amount spent at the stop
 */
export const getStopExpenseTotal = (expenses, stopId) => {
  return expenses
    .filter(expense => expense.stopId === stopId)
    .reduce((total, expense) => total + (parseFloat(expense.amount) || 0), 0)
}

/**
 * Get count of expenses for a stop
 * @param {Object[]} expenses - Array of all expenses
 * @param {number} stopId - ID of the stop
 * @returns {number} Number of expenses for the stop
 */
export const getStopExpenseCount = (expenses, stopId) => {
  return expenses.filter(expense => expense.stopId === stopId).length
}

/**
 * Group expenses by category
 * @param {Object[]} expenses - Array of all expenses
 * @returns {Object} Expenses grouped by category with totals
 */
export const getExpensesByCategory = (expenses) => {
  const categories = {}
  
  expenses.forEach(expense => {
    const category = expense.category || 'other'
    if (!categories[category]) {
      categories[category] = 0
    }
    categories[category] += parseFloat(expense.amount) || 0
  })
  
  return categories
}

/**
 * Group expenses by stop with metadata
 * @param {Object[]} expenses - Array of all expenses
 * @param {Object[]} stops - Array of stops
 * @returns {Object} Expenses grouped by stop with totals and counts
 */
export const getExpensesByStop = (expenses, stops) => {
  const stopExpenses = {}
  
  stops.forEach(stop => {
    const stopExpenseList = expenses.filter(expense => expense.stopId === stop.id)
    if (stopExpenseList.length > 0) {
      stopExpenses[stop.name] = {
        total: stopExpenseList.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0),
        count: stopExpenseList.length
      }
    }
  })
  
  return stopExpenses
}