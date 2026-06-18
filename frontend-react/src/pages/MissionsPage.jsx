import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function MissionsPage() {
  const [missions, setMissions] = useState([])
  const [toutesLesMissions, setToutesLesMissions] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    type: '', lieu: '', dateDebut: '', nbBenevoles: 1, description: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  const STATUTS = ["OUVERTE","EN_COURS","TERMINEE","ANNULEE","SUSPENDUE"];
  const BADGE   = { OUVERTE:"badge-green", EN_COURS:"badge-orange", TERMINEE:"badge-gray", ANNULEE:"badge-red", SUSPENDUE:"badge-amber" };

  useEffect(() => {
    chargerMissions()

    const ws = new WebSocket("ws://localhost:8081/ws")
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.event === "MISSION_UPDATE") {
          chargerMissions()
        }
      } catch (e) {
        if (event.data === "MISSION_UPDATE") {
          chargerMissions()
        }
      }
    }
    ws.onerror = (err) => console.error("WebSocket error:", err)
    return () => ws.close()
  }, [])

  const chargerMissions = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/missions')
      setToutesLesMissions(data || [])
      setMissions(data || [])
    } catch (error) {
      console.error("Erreur chargement missions:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dt) => {
    if (!dt) return "—";
    if (Array.isArray(dt)) {
      const [y,m,d] = dt;
      return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    }
    if (typeof dt === "string") return dt.substring(0,10);
    return "—";
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const m = toutesLesMissions.find(x => x.id === id)
      if (m) {
        setIdEnCours(id)
        setFormData({
          type: m.type || '',
          lieu: m.lieu || '',
          dateDebut: formatDate(m.dateDebut),
          nbBenevoles: m.nbBenevoles || 1,
          description: m.description || ''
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
      nbBenevoles: Number(formData.nbBenevoles),
      dateDebut: formData.dateDebut || null
    }

    try {
      if (idEnCours === null) {
        data.statut = "OUVERTE"
        await apiService.post('/missions', data)
      } else {
        await apiService.put(`/missions/${idEnCours}`, data)
      }
      fermerModal()
      chargerMissions()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const changerStatut = async (id, statut) => {
    try {
      await apiService.patch(`/missions/${id}/statut?statut=${encodeURIComponent(statut)}`)
      chargerMissions()
    } catch (error) {
      console.error("Erreur statut:", error)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette mission ?")) return
    try {
      await apiService.delete(`/missions/${id}`)
      chargerMissions()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && toutesLesMissions.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Missions</h1>
      <p className="subtitle">{missions.length} mission(s)</p>

      <div className="toolbar">
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Créer une mission</button>
      </div>

      <div className="cards-grid">
        {missions.length === 0 ? (
          <div className="empty" style={{gridColumn:"1/-1"}}><div className="empty-icon">—</div><p>Aucune mission créée</p></div>
        ) : (
          missions.map(m => (
            <div key={m.id} className="item-card">
              <div className="item-card-header">
                <div>
                  <div className="item-card-name">{m.type || "—"}</div>
                  <div className="item-card-email">{m.lieu || "—"} · {formatDate(m.dateDebut)}</div>
                </div>
                <span className={`badge ${BADGE[m.statut]||"badge-gray"}`}>{m.statut || "—"}</span>
              </div>
              
              {m.description && <div className="item-card-info">{m.description}</div>}
              <div className="item-card-info">{m.nbBenevoles || 0} bénévole(s) requis</div>
              
              <div style={{marginBottom:"12px"}}>
                <label style={{fontSize:"11px", color:"var(--text-muted)", fontWeight:600}}>Changer le statut :</label>
                <select 
                  value={m.statut}
                  onChange={(e) => changerStatut(m.id, e.target.value)}
                  style={{marginTop:"4px", fontSize:"12px", padding:"5px 10px", background:"var(--bg-secondary)", border:"1px solid var(--border-glass)", borderRadius:"8px", width:"100%", color:"var(--text-primary)", cursor:"pointer"}}
                >
                  {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="item-card-actions">
                <button className="btn btn-white btn-sm" style={{flex:1, justifyContent:"center"}} onClick={() => ouvrirModal(m.id)}>Modifier</button>
                <button className="btn btn-red btn-sm" onClick={() => supprimer(m.id)}>Supprimer</button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && fermerModal()}>
          <div className="modal">
            <div className="modal-head">
              <span className="modal-title">{idEnCours ? "Modifier mission" : "Nouvelle mission"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-group">
                  <label>Type de mission *</label>
                  <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option value="">Choisir...</option>
                    <option>Collecte</option>
                    <option>Distribution</option>
                    <option>Sensibilisation</option>
                    <option>Logistique</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Lieu *</label>
                  <input type="text" required placeholder="Ex: Casablanca" value={formData.lieu} onChange={e => setFormData({...formData, lieu: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date de début *</label>
                    <input type="date" required value={formData.dateDebut} onChange={e => setFormData({...formData, dateDebut: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Nb bénévoles requis</label>
                    <input type="number" min="1" value={formData.nbBenevoles} onChange={e => setFormData({...formData, nbBenevoles: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows="3" placeholder="Détails de la mission..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-white" onClick={fermerModal}>Annuler</button>
                  <button type="submit" className="btn btn-green">{idEnCours ? "Enregistrer" : "Créer"}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MissionsPage
