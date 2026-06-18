import { useState, useEffect } from 'react'
import { apiService } from '../services/api'
import { useAuth } from '../services/AuthContext'

function DemandesBeneficiairePage() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [availableStocks, setAvailableStocks] = useState([])

  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    titre: '',
    description: '',
    categorie: '',
    quantite: '',
    unite: 'kg',
    adresseLivraison: user?.adresse || ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    if (user?.id) {
      chargerDemandes()
    }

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
  }, [user])

  const chargerDemandes = async () => {
    try {
      setLoading(true)
      const data = await apiService.get(`/demandes/beneficiaire/${user.id}`)
      setDemandes(data || [])
    } catch (err) {
      console.error("Erreur chargement demandes:", err)
      setError("Impossible de charger vos demandes de don.")
    } finally {
      setLoading(false)
    }
  }

  const ouvrirModal = async (demande = null) => {
    let stocks = [];
    try {
      const data = await apiService.get('/stocks');
      stocks = (data || []).filter(s => {
        const dispo = s.quantiteDisponible !== undefined ? s.quantiteDisponible : (s.quantite - (s.quantiteReservee || 0));
        return dispo > 0;
      });
      setAvailableStocks(stocks);
    } catch (err) {
      console.error("Erreur chargement stocks disponibles:", err);
    }

    if (demande) {
      setIdEnCours(demande.id)
      setFormData({
        titre: demande.titre || '',
        description: demande.description || '',
        categorie: demande.categorie || '',
        quantite: demande.quantite || '',
        unite: demande.unite || 'kg',
        adresseLivraison: demande.adresseLivraison || ''
      })
    } else {
      setIdEnCours(null)
      setFormData({
        ...initialFormState,
        categorie: stocks.length > 0 ? stocks[0].categorie : '',
        unite: stocks.length > 0 ? (stocks[0].unite || 'kg') : 'kg',
        adresseLivraison: user?.adresse || ''
      })
    }
    setShowModal(true)
  }

  const fermerModal = () => setShowModal(false)

  const sauvegarder = async (e) => {
    e.preventDefault()
    
    // Valider la quantité par rapport au stock réel disponible
    const selectedStock = availableStocks.find(s => s.categorie === formData.categorie);
    if (selectedStock) {
      const dispo = selectedStock.quantiteDisponible !== undefined ? selectedStock.quantiteDisponible : (selectedStock.quantite - (selectedStock.quantiteReservee || 0));
      if (Number(formData.quantite) > dispo) {
        setError(`La quantité demandée ne peut pas dépasser la quantité disponible en stock (${dispo} ${selectedStock.unite || 'kg'})`);
        return;
      }
    } else if (availableStocks.length > 0) {
      setError("Veuillez sélectionner un produit valide disponible en stock.");
      return;
    }

    const payload = {
      ...formData,
      quantite: Number(formData.quantite) || 0,
      beneficiaire: { id: user.id }
    }

    try {
      setError('')
      setSuccess('')
      if (idEnCours === null) {
        await apiService.post('/demandes', payload)
        showFeedback("Votre demande de don a été créée avec succès et le stock correspondant est réservé.")
      } else {
        await apiService.put(`/demandes/${idEnCours}`, payload)
        showFeedback("Votre demande de don a été modifiée avec succès.")
      }
      fermerModal()
      chargerDemandes()
    } catch (err) {
      setError("Erreur lors de l'enregistrement de la demande : " + err.message)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Voulez-vous supprimer cette demande ?")) return
    try {
      setError('')
      setSuccess('')
      await apiService.delete(`/demandes/${id}`)
      showFeedback("Demande supprimée avec succès.")
      chargerDemandes()
    } catch (err) {
      setError("Erreur lors de la suppression de la demande.")
    }
  }

  const showFeedback = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 4000)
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
      <h1>Mes Demandes de Don</h1>
      <p className="subtitle">Formulez vos besoins pour recevoir des dons alimentaires ou de première nécessité.</p>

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

      <div className="toolbar" style={{ justifyContent: 'space-between', display: 'flex' }}>
        <div></div>
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Faire une demande</button>
      </div>

      <div className="cards-grid">
        {loading ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Chargement de vos demandes...
          </div>
        ) : demandes.length === 0 ? (
          <div className="empty" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-icon">📝</div>
            <p>Vous n'avez formulé aucune demande de don pour le moment.</p>
          </div>
        ) : (
          demandes.map(d => (
            <div key={d.id} className="item-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="item-card-header" style={{ marginBottom: '8px' }}>
                  <div>
                    <div className="item-card-name" style={{ fontSize: '16px' }}>{d.titre}</div>
                    <div className="item-card-email" style={{ marginTop: '2px' }}>Catégorie : {d.categorie}</div>
                  </div>
                  <span className={`badge ${getStatusBadge(d.statut)}`}>
                    {formatStatus(d.statut)}
                  </span>
                </div>
                <div className="item-card-info" style={{ margin: '12px 0 6px', fontSize: '13.5px' }}>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '8px', lineHeight: '1.4' }}>
                    {d.description || 'Aucune description fournie.'}
                  </p>
                  <div>📦 <b>Quantité :</b> {d.quantite} {d.unite}</div>
                  <div style={{ marginTop: '4px' }}>📍 <b>Adresse :</b> {d.adresseLivraison || 'Non spécifiée'}</div>
                </div>
              </div>

              {d.statut === 'EN_ATTENTE' && (
                <div className="item-card-actions" style={{ marginTop: '16px', display: 'flex', gap: '6px', width: '100%' }}>
                  <button className="btn btn-white btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => ouvrirModal(d)}>
                    ✏️ Modifier
                  </button>
                  <button className="btn btn-red btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => supprimer(d.id)}>
                    🗑️ Supprimer
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && fermerModal()}>
          <div className="modal" style={{ maxWidth: '500px' }}>
            <div className="modal-head">
              <span className="modal-title">{idEnCours ? "Modifier la demande" : "Faire une demande de don"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-group">
                  <label>Titre de votre demande *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Ex: Panier alimentaire de base, Vêtements chauds" 
                    value={formData.titre} 
                    onChange={e => setFormData({ ...formData, titre: e.target.value })} 
                  />
                </div>

                <div className="form-group">
                  <label>Description du besoin *</label>
                  <textarea 
                    rows="3"
                    required
                    placeholder="Précisez votre demande (ex: Pack lait, huile, farine pour une famille de 4)" 
                    value={formData.description} 
                    onChange={e => setFormData({ ...formData, description: e.target.value })} 
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Produit Disponible (Stock) *</label>
                    {availableStocks.length === 0 ? (
                      <div style={{ color: 'var(--red)', fontSize: '13px', marginTop: '6px' }}>
                        ⚠️ Aucun produit en stock disponible pour le moment.
                      </div>
                    ) : (
                      <select 
                        value={formData.categorie} 
                        onChange={e => {
                          const selected = availableStocks.find(s => s.categorie === e.target.value);
                          setFormData({ 
                            ...formData, 
                            categorie: e.target.value,
                            unite: selected ? (selected.unite || 'kg') : 'kg'
                          });
                        }}
                      >
                        {availableStocks.map(s => {
                          const dispo = s.quantiteDisponible !== undefined ? s.quantiteDisponible : (s.quantite - (s.quantiteReservee || 0));
                          return (
                            <option key={s.id} value={s.categorie}>
                              {s.categorie} (Dispo: {dispo} {s.unite || 'kg'})
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>
                  <div className="form-row" style={{ gap: '6px' }}>
                    <div className="form-group">
                      <label>Quantité *</label>
                      <input 
                        type="number" 
                        required 
                        min="0.1" 
                        step="any"
                        placeholder="Ex: 5" 
                        value={formData.quantite} 
                        onChange={e => setFormData({ ...formData, quantite: e.target.value })} 
                      />
                    </div>
                    <div className="form-group">
                      <label>Unité</label>
                      <select 
                        value={formData.unite} 
                        onChange={e => setFormData({ ...formData, unite: e.target.value })}
                      >
                        <option>kg</option>
                        <option>litres</option>
                        <option>pièces</option>
                        <option>sacs</option>
                        <option>boîtes</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Adresse de livraison souhaitée *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Votre adresse complète pour le livreur" 
                    value={formData.adresseLivraison} 
                    onChange={e => setFormData({ ...formData, adresseLivraison: e.target.value })} 
                  />
                </div>

                <div className="form-actions" style={{ marginTop: '20px' }}>
                  <button type="button" className="btn btn-white" onClick={fermerModal}>Annuler</button>
                  <button type="submit" className="btn btn-green">Soumettre la demande</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DemandesBeneficiairePage
