// services/settings/settings.service.js
import api from '../api'

const SettingsService = {
  // GET minimum deposit ya system (public)
  getMinimumDeposit: async () => {
    try {
      const response = await api.get('/settings/min-deposit')
      return response.data
    } catch (error) {
      if (error.response?.data) return error.response.data
      return { success: false, message: error.message || 'Failed to load minimum deposit.' }
    }
  },

  // PUT minimum deposit (ADMIN)  { minimum_deposit }
  updateMinimumDeposit: async (minimum_deposit) => {
    try {
      const response = await api.put('/settings/min-deposit', { minimum_deposit })
      return response.data
    } catch (error) {
      if (error.response?.data) return error.response.data
      return { success: false, message: error.message || 'Failed to update minimum deposit.' }
    }
  }
}

export default SettingsService
