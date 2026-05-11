import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

// Page pour les bénéficiaires
function BeneficiairesPage() {
  const [beneficiaires, setBeneficiaires] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  
  // État du formulaire
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    email: ''
  })

  // Charger les bénéficiaires au montage du composant
  useEffect(() => {
    fetchBeneficiaires()
  }, [])

  // Fonction pour récupérer les bénéficiaires de la BD
  const fetchBeneficiaires = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiService.get('/beneficiaires')
      setBeneficiaires(data || [])
    } catch (err) {
      setError(err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  // Créer un nouveau bénéficiaire
  const handleCreateBeneficiaire = async (e) => {
    e.preventDefault()
    
    try {
      await apiService.post('/beneficiaires', formData)
      // Réinitialiser le formulaire
      setFormData({ nom: '', prenom: '', telephone: '', email: '' })
      setShowForm(false)
      // Recharger la liste
      await fetchBeneficiaires()
    } catch (err) {
      setError('Erreur lors de la création: ' + err.message)
    }
  }

  // Supprimer un bénéficiaire
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce bénéficiaire?')) {
      return
    }

    try {
      await apiService.delete(`/beneficiaires/${id}`)
      // Recharger la liste
      await fetchBeneficiaires()
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message)
    }
  }

  // Affichage du chargement
  if (loading) {
    return (
      <div className="page">
        <h1>❤️ Bénéficiaires</h1>
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
          ⏳ Chargement des données depuis la base de données...
        </p>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>❤️ Bénéficiaires</h1>
      <p className="subtitle">Gestion des bénéficiaires de vos dons</p>

      {/* Affichage des erreurs */}
      {error && (
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '16px',
          color: '#dc2626'
        }}>
          ❌ {error}
        </div>
      )}

      {/* Statistiques */}
      <div className="stats">
        <div className="stat">
          <div className="stat-num">{beneficiaires.length}</div>
          <div className="stat-label">Bénéficiaires</div>
        </div>
      </div>

      {/* Bouton ajouter */}
      <div style={{ marginBottom: '20px' }}>
        <button
          className="btn btn-green"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✖️ Annuler' : '➕ Ajouter un bénéficiaire'}
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Créer un nouveau bénéficiaire</h3>
          </div>
          <form onSubmit={handleCreateBeneficiaire} style={{ padding: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input
                type="text"
                placeholder="Nom"
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                required
                style={{
                  padding: '10px',
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  fontFamily: 'Nunito'
                }}
              />
              <input
                type="text"
                placeholder="Prénom"
                value={formData.prenom}
                onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                required
                style={{
                  padding: '10px',
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  fontFamily: 'Nunito'
                }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input
                type="tel"
                placeholder="Téléphone"
                value={formData.telephone}
                onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                style={{
                  padding: '10px',
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  fontFamily: 'Nunito'
                }}
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                style={{
                  padding: '10px',
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  fontFamily: 'Nunito'
                }}
              />
            </div>
            <button type="submit" className="btn btn-green">
              ✅ Créer le bénéficiaire
            </button>
          </form>
        </div>
      )}

      {/* Tableau des bénéficiaires */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">👥 Liste des bénéficiaires ({beneficiaires.length})</h3>
        </div>
        
        {beneficiaires.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            <p>Aucun bénéficiaire trouvé. Ajoutez-en un pour commencer!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead style={{ borderBottom: '2px solid #d1fae5' }}>
                <tr>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Nom</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Prénom</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Téléphone</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {beneficiaires.map((benef) => (
                  <tr key={benef.id} style={{ borderBottom: '1px solid #f0fdf4' }}>
                    <td style={{ padding: '12px' }}>{benef.nom || '-'}</td>
                    <td style={{ padding: '12px' }}>{benef.prenom || '-'}</td>
                    <td style={{ padding: '12px' }}>{benef.telephone || '-'}</td>
                    <td style={{ padding: '12px' }}>{benef.email || '-'}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleDelete(benef.id)}
                        style={{
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        🗑️ Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default BeneficiairesPage
