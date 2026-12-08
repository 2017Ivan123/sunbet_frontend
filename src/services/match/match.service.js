// services/match.service.js
import api from '../api'

export const matchService = {
  // --- PUBLIC ENDPOINTS ---
  getUpcomingMatches() {
    return api.get('/match/upcoming', { timeout: 60000 })
  },

  getLiveMatches() {
    return api.get('/match/live', { timeout: 60000 })
  },

  getFootballApiLiveMatches() {
    return api.get('/match/football-api/live')
  },

  getFootballApiMarkets(externalId, status) {
    return api.get(`/match/football-api/${externalId}/markets`, { params: { status } })
  },

  getMatchDetails(id) {
    return api.get(`/match/${id}`)
  },

  // --- ADMIN / MANAGEMENT ENDPOINTS ---
  getAdminMatches(params = {}) {
    return api.get('/match/admin/all', { params, timeout: 60000 })
  },

  // Create Match (POST /api/match)
  createMatch(matchData) {
    // matchData = { home_team, away_team, date, time, league, odds }
    return api.post('/match', matchData)
  },

  updateMatch(id, matchData) {
    return api.put(`/match/${id}`, matchData)
  },

  deleteMatch(id) {
    return api.delete(`/match/${id}`)
  },

  createMultipleMatches(matchesData) {
    return api.post('/match/bulk', { matches: matchesData })
  },

  // Auto-generate random matches (POST /api/match/generate)
  generateMatches(options = {}) {
    return api.post('/match/generate', options)
  },

  uploadMatchesFile(file) {
    const formData = new FormData()
    formData.append('file', file)
    
    return api.post('/match/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // Update Match Odds (PATCH /api/match/:id/odds)
  updateMatchOdds(id, odds) {
    return api.patch(`/match/${id}/odds`, { odds })
  },

  // Update Match Status (PATCH /api/match/:id/status)
  updateMatchStatus(id, status) {
    return api.patch(`/match/${id}/status`, { status })
  }
}