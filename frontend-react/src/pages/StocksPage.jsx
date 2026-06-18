import { useState, useEffect } from 'react'
import { apiService } from '../services/api'
import { useAuth } from '../services/AuthContext'

function StocksPage() {
  const { user } = useAuth()
  const [stocks, setStocks] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = { 
    categorie: 'Produits de base', 
    quantite: '', 
    seuilMinimum: '', 
    conditionConservation: '',
    dateExpiration: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerStocks()

    const ws = new WebSocket("ws://localhost:8081/ws")
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.event === "STOCK_UPDATE") {
          chargerStocks()
        }
      } catch (e) {
        if (event.data === "STOCK_UPDATE") {
          chargerStocks()
        }
      }
    }
    ws.onerror = (err) => console.error("WebSocket error:", err)
    return () => ws.close()
  }, [])

  const chargerStocks = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/stocks')
      setStocks(data || [])
    } catch (error) {
      console.error("Erreur chargement stocks:", error)
    } finally {
      setLoading(false)
    }
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const s = stocks.find(x => x.id === id)
      if (s) {
        setIdEnCours(id)
        setFormData({
          categorie: s.categorie || '',
          quantite: s.quantite || '',
          seuilMinimum: s.seuilMinimum || '',
          conditionConservation: s.conditionConservation || '',
          dateExpiration: s.dateExpiration || ''
        })
      }
    } else {
      setIdEnCours(null)
      setFormData(initialFormState)
    }
    setShowModal(true)
  }

  const fermerModal = () => setShowModal(false)

  const sauvegarder = async (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      quantite: Number(formData.quantite),
      seuilMinimum: Number(formData.seuilMinimum) || null,
      dateExpiration: formData.dateExpiration
    }

    try {
      if (idEnCours === null) {
        await apiService.post('/stocks', data)
      } else {
        await apiService.put(`/stocks/${idEnCours}`, data)
      }
      fermerModal()
      chargerStocks()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce stock ?")) return
    try {
      await apiService.delete(`/stocks/${id}`)
      chargerStocks()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && stocks.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Gestion des stocks</h1>
      <p className="subtitle">{stocks.length} catégorie(s) en stock</p>

      {(user?.role === 'ADMINISTRATEUR' || user?.role === 'FOURNISSEUR_STOCKAGE') && (
        <div className="toolbar">
          <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter un stock</button>
        </div>
      )}

      <div className="cards-grid">
        {stocks.length === 0 ? (
          <div className="empty" style={{gridColumn:"1/-1"}}><div className="empty-icon">—</div><p>Aucun stock enregistré</p></div>
        ) : (
          stocks.map(s => {
            const qty = s.quantite || 0;
            const seuil = s.seuilMinimum || 0;
            const pct = seuil ? Math.min(100, Math.round((qty / seuil) * 100)) : 100;
            const isLow = seuil && qty < seuil;
            const barColor = isLow ? 'var(--red)' : pct > 150 ? 'var(--green)' : 'var(--accent)';

            return (
              <div key={s.id} className="item-card">
                <div className="item-card-header">
                  <div>
                    <div className="item-card-name">{s.categorie || "—"}</div>
                    <div className="item-card-email">{s.conditionConservation || "Standard"}</div>
                  </div>
                  <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                    {isLow ? 'Stock bas' : 'OK'}
                  </span>
                </div>
                
                <div style={{ margin: '8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <b>Expiration :</b> <span style={{ color: 'var(--red)', fontWeight: 'bold' }}>{s.dateExpiration || "Non spécifiée"}</span>
                </div>

                <div style={{marginBottom:"14px"}}>
                  <div style={{display:"flex", justifyContent:"space-between", fontSize:"13px", marginBottom:"6px"}}>
                    <span style={{fontWeight:700, color:"var(--text-primary)"}}>{qty} unités</span>
                    <span style={{color:"var(--text-muted)"}}>Seuil: {seuil || '—'}</span>
                  </div>
                  <div style={{height:"6px", background:"var(--border-glass)", borderRadius:"99px", overflow:"hidden"}}>
                    <div style={{height:"100%", width:`${Math.min(pct, 100)}%`, background:barColor, borderRadius:"99px", transition:"width 0.6s ease"}}></div>
                  </div>
                </div>
                {(user?.role === 'ADMINISTRATEUR' || user?.role === 'FOURNISSEUR_STOCKAGE') && (
                  <div className="item-card-actions">
                    <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(s.id)} style={{flex:1, justifyContent:"center"}}>Modifier</button>
                    <button className="btn btn-red btn-sm" onClick={() => supprimer(s.id)}>Supprimer</button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && fermerModal()}>
          <div className="modal">
            <div className="modal-head">
              <span className="modal-title">{idEnCours ? "Modifier stock" : "Nouveau stock"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-group">
                  <label>Catégorie *</label>
                  <select required value={formData.categorie} onChange={e => setFormData({...formData, categorie: e.target.value})}>
                    <option value="Produits de base">Produits de base</option>
                    <option value="Conserves">Conserves</option>
                    <option value="Produits laitiers">Produits laitiers</option>
                    <option value="Protéines">Protéines</option>
                    <option value="Produits frais">Produits frais</option>
                    <option value="Boulangerie">Boulangerie</option>
                    <option value="Produits divers">Produits divers</option>
                    <option value="Produits spécifiques">Produits spécifiques</option>
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Quantité *</label>
                    <input type="number" required min="0" placeholder="Ex: 100" value={formData.quantite} onChange={e => setFormData({...formData, quantite: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Seuil minimum</label>
                    <input type="number" min="0" placeholder="Ex: 20" value={formData.seuilMinimum} onChange={e => setFormData({...formData, seuilMinimum: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date d'expiration *</label>
                    <input type="date" required value={formData.dateExpiration} onChange={e => setFormData({...formData, dateExpiration: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Condition de conservation</label>
                    <input type="text" placeholder="Ex: Sec et frais" value={formData.conditionConservation} onChange={e => setFormData({...formData, conditionConservation: e.target.value})} />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-white" onClick={fermerModal}>Annuler</button>
                  <button type="submit" className="btn btn-green">Enregistrer</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StocksPage
