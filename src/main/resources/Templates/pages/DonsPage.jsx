import { useState, useEffect } from 'react'
import { apiService } from '../services/api'
fetch("http://localhost:8081/api/dons", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(don),
})

// Page pour gérer les dons
function DonsPage() {
  const [dons, setDons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // État pour le formulaire
  const [nouveauDon, setNouveauDon] = useState({
    montant: '',
    description: '',
    type: '',
  })

  // Charger les dons au montage du composant
  useEffect(() => {
    fetchDons()
  }, [])

  // Fonction pour récupérer les dons de la BD
  const fetchDons = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiService.get('/dons')
      setDons(data || [])
    } catch (err) {
      setError('Erreur lors du chargement: ' + err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fonction pour ajouter un nouveau don
  const ajouterDon = async () => {
    if (nouveauDon.montant && nouveauDon.description) {
      try {
        setError(null)
        await apiService.post('/dons', {
          montant: parseFloat(nouveauDon.montant),
          description: nouveauDon.description,
          type: nouveauDon.type || 'Général'
        })
        // Réinitialiser le formulaire
        setNouveauDon({ montant: '', description: '', type: '' })
        // Recharger la liste
        await fetchDons()
      } catch (err) {
        setError('Erreur lors de la création: ' + err.message)
      }
    } else {
      setError('Veuillez remplir tous les champs')
    }
  }

  // Fonction pour supprimer un don
  const supprimerDon = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce don?')) {
      return
    }

    try {
      setError(null)
      await apiService.delete(`/dons/${id}`)
      // Recharger la liste
      await fetchDons()
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message)
    }
  }

  // Affichage du chargement
  if (loading) {
    return (
      <div className="page">
        <h1> Gestion des Dons</h1>
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
          Chargement des données depuis la base de données...
        </p>
      </div>
    )
  }

  return (
    <div className="page">
      <h1> Gestion des Dons</h1>
      <p className="subtitle">Ajouter et consulter les dons reçus</p>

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
           {error}
        </div>
      )}

      {/* Formulaire pour ajouter un don */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Ajouter un nouveau don</h3>
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <input
              type="number"
              placeholder="Montant (euros)"
              value={nouveauDon.montant}
              onChange={(e) => setNouveauDon({...nouveauDon, montant: e.target.value})}
              style={{
                padding: '10px',
                border: '1px solid #d1fae5',
                borderRadius: '8px',
                fontFamily: 'Nunito'
              }}
            />
            <input
              type="text"
              placeholder="Type de don (Argent, Aliments, etc...)"
              value={nouveauDon.type}
              onChange={(e) => setNouveauDon({...nouveauDon, type: e.target.value})}
              style={{
                padding: '10px',
                border: '1px solid #d1fae5',
                borderRadius: '8px',
                fontFamily: 'Nunito'
              }}
            />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Description du don"
              value={nouveauDon.description}
              onChange={(e) => setNouveauDon({...nouveauDon, description: e.target.value})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1fae5',
                borderRadius: '8px',
                fontFamily: 'Nunito'
              }}
            />
          </div>
          <button 
            onClick={ajouterDon}
            className="btn btn-green"
          >
            Ajouter le don
          </button>
        </div>
      </div>

      {/* Tableau des dons */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Liste des dons ({dons.length})</h3>
        </div>
        {dons.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            <p>Aucun don trouvé. Ajoutez-en un pour commencer!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead style={{ borderBottom: '2px solid #d1fae5' }}>
                <tr>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Montant</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {dons.map((don) => (
                  <tr key={don.id} style={{ borderBottom: '1px solid #f0fdf4' }}>
                    <td style={{ padding: '12px' }}>{don.type || '-'}</td>
                    <td style={{ padding: '12px' }}>
                      {typeof don.montant === 'number' ? `${don.montant.toFixed(2)}€` : don.montant || '-'}
                    </td>
                    <td style={{ padding: '12px' }}>{don.description || '-'}</td>
                    <td style={{ padding: '12px' }}>
                      {don.dateCreation ? new Date(don.dateCreation).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => supprimerDon(don.id)}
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

export default DonsPage
