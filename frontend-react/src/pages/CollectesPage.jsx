import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function CollectesPage() {
  const [collectes, setCollectes] = useState([])
  const [toutesLesCollectes, setToutesLesCollectes] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = { date: '', itineraire: '' }
  const [formData, setFormData] = useState(initialFormState)

  const STATUTS = ["PLANIFIEE","EN_COURS","TERMINEE","ANNULEE","ECHEC"];
  const BADGE   = { PLANIFIEE:"badge-blue", EN_COURS:"badge-orange", TERMINEE:"badge-green", ANNULEE:"badge-red", ECHEC:"badge-red" };

  useEffect(() => {
    chargerCollectes()

    const ws = new WebSocket("ws://localhost:8081/ws")
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.event === "COLLECTE_UPDATE") {
          chargerCollectes()
        }
      } catch (e) {
        if (event.data === "COLLECTE_UPDATE") {
          chargerCollectes()
        }
      }
    }
    ws.onerror = (err) => console.error("WebSocket error:", err)
    return () => ws.close()
  }, [])

  const chargerCollectes = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/collectes')
      setToutesLesCollectes(data || [])
      setCollectes(data || [])
    } catch (error) {
      console.error("Erreur chargement collectes:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dt) => {
    if (!dt) return "—";
    if (Array.isArray(dt)) {
      const [y,m,d,h,mn] = dt;
      return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')} ${String(h||0).padStart(2,'0')}:${String(mn||0).padStart(2,'0')}`;
    }
    if (typeof dt === "string") return dt.replace("T", " ").substring(0, 16);
    return "—";
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const c = toutesLesCollectes.find(x => x.id === id)
      if (c) {
        setIdEnCours(id)
        
        let dtStr = c.datePlanifiee || ""
        if (Array.isArray(dtStr)) {
          const [y,m,d,h,mn] = dtStr;
          dtStr = `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}T${String(h||0).padStart(2,'0')}:${String(mn||0).padStart(2,'0')}`;
        } else if (typeof dtStr === 'string') {
          dtStr = dtStr.substring(0,16)
        }

        setFormData({
          date: dtStr,
          itineraire: c.itineraire || ''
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
      datePlanifiee: formData.date,
      itineraire: formData.itineraire
    }

    try {
      if (idEnCours === null) {
        data.statut = "PLANIFIEE"
        await apiService.post('/collectes', data)
      } else {
        await apiService.put(`/collectes/${idEnCours}`, data)
      }
      fermerModal()
      chargerCollectes()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const changerStatut = async (id, statut) => {
    try {
      await apiService.patch(`/collectes/${id}/statut?statut=${encodeURIComponent(statut)}`)
      chargerCollectes()
    } catch (error) {
      console.error("Erreur statut:", error)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette collecte ?")) return
    try {
      await apiService.delete(`/collectes/${id}`)
      chargerCollectes()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && toutesLesCollectes.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Collectes</h1>
      <p className="subtitle">{collectes.length} collecte(s)</p>

      <div className="toolbar">
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Planifier une collecte</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Description</th><th>Date planifiée</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {collectes.length === 0 ? (
              <tr><td colSpan="4"><div className="empty"><div className="empty-icon">—</div><p>Aucune collecte planifiée</p></div></td></tr>
            ) : (
              collectes.map(c => (
                <tr key={c.id}>
                  <td><b>{c.itineraire || "Collecte #" + c.id}</b></td>
                  <td>{formatDate(c.datePlanifiee)}</td>
                  <td>
                    <select 
                      value={c.statut}
                      onChange={(e) => changerStatut(c.id, e.target.value)}
                      style={{fontSize:"12px", padding:"5px 10px", background:"var(--bg-secondary)", border:"1px solid var(--border-glass)", borderRadius:"8px", color:"var(--text-primary)", cursor:"pointer", marginBottom:"4px"}}
                    >
                      {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <br/><span className={`badge ${BADGE[c.statut]||"badge-gray"}`}>{c.statut || "—"}</span>
                  </td>
                  <td>
                    <div style={{display:"flex", gap:"6px"}}>
                      <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(c.id)}>Modifier</button>
                      <button className="btn btn-red btn-sm" onClick={() => supprimer(c.id)}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && fermerModal()}>
          <div className="modal">
            <div className="modal-head">
              <span className="modal-title">{idEnCours ? "Modifier collecte" : "Nouvelle collecte"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-group">
                  <label>Itinéraire / Description *</label>
                  <textarea rows="3" required placeholder="Détails du trajet..." value={formData.itineraire} onChange={e => setFormData({...formData, itineraire: e.target.value})}></textarea>
                </div>
                <div className="form-group">
                  <label>Date planifiée *</label>
                  <input type="datetime-local" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-white" onClick={fermerModal}>Annuler</button>
                  <button type="submit" className="btn btn-green">Planifier</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CollectesPage
