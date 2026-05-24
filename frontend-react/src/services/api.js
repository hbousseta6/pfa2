// Service pour appels API
// URL de base du backend
const API_URL = 'http://localhost:8081/api'

export const apiService = {
  // GET - Récupérer des données
  get: async (endpoint) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`)
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`)
      }
      const data = await response.json()
      return data.data // Retourne les données (ApiResponse.data)
    } catch (error) {
      console.error('Erreur GET:', error)
      throw error
    }
  },

  // POST - Créer des données
  post: async (endpoint, body) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la création')
      }

      return data.data
    } catch (error) {
      console.error('Erreur POST:', error)
      throw error
    }
  },

  // PUT - Modifier des données
  put: async (endpoint, body) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la modification')
      }

      return data.data
    } catch (error) {
      console.error('Erreur PUT:', error)
      throw error
    }
  },

  // DELETE - Supprimer des données
  delete: async (endpoint) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Suppression échouée`)
      }

      return true
    } catch (error) {
      console.error('Erreur DELETE:', error)
      throw error
    }
  },

  // PATCH - Mise à jour partielle
  patch: async (endpoint) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'PATCH'
      })

      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Modification échouée`)
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      console.error('Erreur PATCH:', error)
      throw error
    }
  }
}
