import { useState, useEffect } from 'react'
import { apiService } from '../services/api'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Page pour gérer les livreurs
function LivreursPage() {
  const [livreurs, setLivreurs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)

  // État du formulaire
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    zone: ''
  })

  // Charger les livreurs au montage
  useEffect(() => {
    fetchLivreurs()
  }, [])

  // Fix Leaflet icons
  useEffect(() => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, [])

  // Récupérer les livreurs de la BD
  const fetchLivreurs = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiService.get('/livreurs')
      setLivreurs(data || [])
    } catch (err) {
      setError('Erreur: ' + err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Créer un livreur
  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await apiService.post('/livreurs', formData)
      setFormData({ nom: '', prenom: '', telephone: '', zone: '' })
      setShowForm(false)
      await fetchLivreurs()
    } catch (err) {
      setError('Erreur: ' + err.message)
    }
  }

  // Supprimer un livreur
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr?')) return
    try {
      await apiService.delete(`/livreurs/${id}`)
      await fetchLivreurs()
    } catch (err) {
      setError('Erreur: ' + err.message)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <h1> Gestion des Livreurs</h1>
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
          ⏳ Chargement...
        </p>
      </div>
    )
  }

  return (
    <div className="page">
      <h1> Gestion des Livreurs</h1>
      <p className="subtitle">Gérez votre équipe de livreurs</p>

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

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{livreurs.length}</div>
          <div className="stat-label">Livreurs actifs</div>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button
          className="btn btn-green"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✖️ Annuler' : ' Ajouter un livreur'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Créer un nouveau livreur</h3>
          </div>
          <form onSubmit={handleCreate} style={{ padding: '20px' }}>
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
                type="text"
                placeholder="Zone"
                value={formData.zone}
                onChange={(e) => setFormData({...formData, zone: e.target.value})}
                style={{
                  padding: '10px',
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  fontFamily: 'Nunito'
                }}
              />
            </div>
            <button type="submit" className="btn btn-green">
              Créer le livreur
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title"> Liste des livreurs ({livreurs.length})</h3>
        </div>
        {livreurs.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            <p>Aucun livreur trouvé. Ajoutez-en un!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead style={{ borderBottom: '2px solid #d1fae5' }}>
                <tr>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Nom</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Prénom</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Téléphone</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Zone</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {livreurs.map((livreur) => (
                  <tr key={livreur.id} style={{ borderBottom: '1px solid #f0fdf4' }}>
                    <td style={{ padding: '12px' }}>{livreur.nom || '-'}</td>
                    <td style={{ padding: '12px' }}>{livreur.prenom || '-'}</td>
                    <td style={{ padding: '12px' }}>{livreur.telephone || '-'}</td>
                    <td style={{ padding: '12px' }}>{livreur.zone || '-'}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleDelete(livreur.id)}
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
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <h3 className="card-title"> Carte des zones de livraison</h3>
        </div>
        <div style={{ height: '400px', width: '100%' }}>
          <MapContainer center={[48.8566, 2.3522]} zoom={10} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {/* Ici, vous pouvez ajouter des markers pour chaque livreur basé sur leur zone */}
            <Marker position={[48.8566, 2.3522]}>
              <Popup>
                Paris - Zone centrale
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  )
}

export default LivreursPage
