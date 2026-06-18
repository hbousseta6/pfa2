import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function DemandesAdminPage() {
  const [demandes, setDemandes] = useState([])
  const [tousLesDemandes, setTousLesDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Filtres
  const [recherche, setRecherche] = useState('')
  const [filtreStatut, setFiltreStatut] = useState('TOUS')

  useEffect(() => {
    chargerDemandes()

    const ws = new WebSocket("ws://localhost:8081/ws")
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.event === "DEMANDE_UPDATE") {
          chargerDemandes()
        }
      } catch (e) {
        if (event.data === "DEMANDE_UPDATE") {
          chargerDemandes()
        }
      }
    }
    ws.onerror = (err) => console.error("WebSocket error:", err)
    return () => ws.close()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, filtreStatut, tousLesDemandes])

  const chargerDemandes = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/demandes')
      setTousLesDemandes(data || [])
      setError('')
    } catch (err) {
      console.error("Erreur chargement demandes admin:", err)
      setError("Impossible de charger l'ensemble des demandes de don.")
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesDemandes]

    if (recherche) {
      const query = recherche.toLowerCase()
      liste = liste.filter(d => 
        (d.titre || '').toLowerCase().includes(query) ||
        (d.description || '').toLowerCase().includes(query) ||
        (d.beneficiaire?.nom || '').toLowerCase().includes(query) ||
        (d.beneficiaire?.prenom || '').toLowerCase().includes(query)
      )
    }

    if (filtreStatut !== 'TOUS') {
      liste = liste.filter(d => d.statut === filtreStatut)
    }

    setDemandes(liste)
  }

  const handleUpdateStatus = async (id, nouveauStatut) => {
    try {
      setError('')
      setSuccess('')
      await apiService.patch(`/demandes/${id}/statut?statut=${nouveauStatut}`)
      setSuccess(`Le statut de la demande a été marqué comme ${nouveauStatut === 'ACCEPTEE' ? 'accepté' : 'refusé'}.`)
      chargerDemandes()
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError("Erreur lors de la mise à jour : " + err.message)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette demande définitivement ?")) return
    try {
      setError('')
      setSuccess('')
      await apiService.delete(`/demandes/${id}`)
      setSuccess("Demande supprimée avec succès.")
      chargerDemandes()
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError("Erreur lors de la suppression.")
    }
  }

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'ACCEPTEE': return 'badge-green'
      case 'REFUSEE': return 'badge-red'
      case 'EN_COURS': return 'badge-blue'
      case 'LIVREE': return 'badge-gray'
      default: return 'badge-orange'
    }
  }

  const formatStatus = (statut) => {
    switch (statut) {
      case 'ACCEPTEE': return 'Acceptée'
      case 'REFUSEE': return 'Refusée'
      case 'EN_COURS': return 'En cours de livraison'
      case 'LIVREE': return 'Livrée'
      default: return 'En attente'
    }
  }

  return (
    <div className="page">
      <h1>Suivi des Demandes de Don</h1>
      <p className="subtitle">Validez ou refusez les demandes de paniers ou matériels exprimées par les bénéficiaires.</p>

      {success && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'var(--green-bg)',
          color: '#3ba876',
          border: '1px solid rgba(110, 201, 159, 0.2)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          fontWeight: '500',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>✅</span> {success}
        </div>
      )}

      {error && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'var(--red-bg)',
          color: '#d46a6a',
          border: '1px solid rgba(240, 142, 142, 0.2)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          fontWeight: '500',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar" style={{ marginBottom: '20px' }}>
        <div className="search-wrapper" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Rechercher par bénéficiaire ou titre..." 
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ margin: 0, minWidth: '180px' }}>
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="TOUS">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="ACCEPTEE">Acceptées</option>
            <option value="REFUSEE">Refusées</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Chargement des demandes de don...
          </div>
        ) : demandes.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📝</div>
            <p>Aucune demande de don correspondante.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Bénéficiaire</th>
                  <th>Demande</th>
                  <th>Catégorie</th>
                  <th>Quantité</th>
                  <th>Adresse Livraison</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {demandes.map(d => (
                  <tr key={d.id}>
                    <td>
                      <b style={{ color: 'var(--text-primary)' }}>{d.beneficiaire?.prenom} {d.beneficiaire?.nom}</b>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>📞 {d.beneficiaire?.telephone || 'Non renseigné'}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600' }}>{d.titre}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', maxWidth: '300px' }}>{d.description}</div>
                    </td>
                    <td><span className="badge badge-gray">{d.categorie}</span></td>
                    <td><b>{d.quantite}</b> {d.unite}</td>
                    <td style={{ fontSize: '12.5px' }}>{d.adresseLivraison}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(d.statut)}`}>
                        {formatStatus(d.statut)}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        {d.statut === 'EN_ATTENTE' && (
                          <>
                            <button className="btn btn-green btn-sm" onClick={() => handleUpdateStatus(d.id, 'ACCEPTEE')}>
                              ✓ Accepter
                            </button>
                            <button className="btn btn-red btn-sm" onClick={() => handleUpdateStatus(d.id, 'REFUSEE')}>
                              ✗ Refuser
                            </button>
                          </>
                        )}
                        <button className="btn btn-white btn-sm" onClick={() => supprimer(d.id)} style={{ padding: '6px' }}>
                          🗑️
                        </button>
                      </div>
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

export default DemandesAdminPage
