import { useState, useEffect } from 'react'
import { apiService } from '../services/api'
import { useAuth } from '../services/AuthContext'

function DonsPage() {
  const { user } = useAuth()
  const [dons, setDons] = useState([])
  const [tousLesDons, setTousLesDons] = useState([])
  const [loading, setLoading] = useState(true)

  // Filtres
  const [recherche, setRecherche] = useState('')
  const [filtreStatut, setFiltreStatut] = useState('')

  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)

  const initialFormState = {
    categorie: 'Produits de base', unite: 'kg', quantite: '', localisation: '', description: '', dateExpiration: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerDons()

    const ws = new WebSocket("ws://localhost:8081/ws")
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.event === "DON_UPDATE") {
          chargerDons()
        }
      } catch (e) {
        if (event.data === "DON_UPDATE") {
          chargerDons()
        }
      }
    }
    ws.onerror = (err) => console.error("WebSocket error:", err)
    return () => ws.close()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, filtreStatut, tousLesDons])

  const chargerDons = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/dons')
      setTousLesDons(data || [])
    } catch (error) {
      console.error("Erreur chargement dons:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesDons]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(d =>
        (d.categorie || "").toLowerCase().includes(rec) ||
        (d.localisation || d.ville || "").toLowerCase().includes(rec)
      )
    }
    if (filtreStatut) {
      liste = liste.filter(d => d.statut === filtreStatut)
    }
    setDons(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const don = tousLesDons.find(d => d.id === id)
      if (don) {
        setIdEnCours(id)
        setFormData({
          categorie: don.categorie || '',
          unite: don.unite || 'kg',
          quantite: don.quantite || '',
          localisation: don.localisation || don.ville || '',
          description: don.description || '',
          dateExpiration: don.dateExpiration || ''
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
    const donData = {
      ...formData,
      quantite: Number(formData.quantite),
      ville: formData.localisation
    }

    try {
      if (idEnCours === null) {
        donData.statut = "PUBLIE"
        await apiService.post('/dons', donData)
      } else {
        await apiService.put(`/dons/${idEnCours}`, donData)
      }
      fermerModal()
      chargerDons()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const changerStatut = async (id, nouveauStatut) => {
    try {
      await apiService.patch(`/dons/${id}/statut?statut=${encodeURIComponent(nouveauStatut)}`)
      chargerDons()
    } catch (error) {
      console.error("Erreur changement statut:", error)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce don ?")) return
    try {
      await apiService.delete(`/dons/${id}`)
      chargerDons()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  const badgeStatut = (statut) => {
    const classes = { 
      PUBLIE: "badge-green", 
      EN_ATTENTE: "badge-orange",
      ACCEPTE: "badge-blue",
      VALIDE: "badge-blue", 
      COLLECTE: "badge-orange", 
      DISTRIBUE: "badge-gray", 
      ANNULE: "badge-red",
      EN_STOCK: "badge-EN_STOCK"
    };
    const labels = { 
      PUBLIE: "Publié", 
      EN_ATTENTE: "En attente",
      ACCEPTE: "Validé (Accepté)",
      VALIDE: "Validé", 
      COLLECTE: "Collecté", 
      DISTRIBUE: "Distribué", 
      ANNULE: "Annulé",
      EN_STOCK: "En Stock"
    };
    return <span className={`badge ${classes[statut] || "badge-gray"}`}>{labels[statut] || statut}</span>;
  }

  if (loading && tousLesDons.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  const totalDons = dons.length;
  const donsPublies = dons.filter(d => d.statut === 'PUBLIE').length;
  const donsDistribues = dons.filter(d => d.statut === 'DISTRIBUE').length;

  return (
    <div className="page">
      <h1>Gestion des dons</h1>
      <p className="subtitle">Consultez et gérez les dons alimentaires disponibles</p>

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{totalDons}</div>
          <div className="stat-label">Dons trouvés</div>
        </div>
        <div className="stat">
          <div className="stat-num">{donsPublies}</div>
          <div className="stat-label">Nouveaux (Publiés)</div>
        </div>
        <div className="stat">
          <div className="stat-num">{donsDistribues}</div>
          <div className="stat-label">Déjà Distribués</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-wrapper">
          <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher par catégorie ou ville..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
          />
        </div>
        <select value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="PUBLIE">Publié</option>
          <option value="VALIDE">Validé</option>
          <option value="COLLECTE">Collecté</option>
          <option value="DISTRIBUE">Distribué</option>
          <option value="ANNULE">Annulé</option>
        </select>
        {(user?.role === 'ADMINISTRATEUR' || user?.role === 'DONATEUR') && (
          <button className="btn btn-green" onClick={() => ouvrirModal()}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Nouveau don
          </button>
        )}
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Catégorie</th>
              <th>Quantité</th>
              <th>Ville</th>
              <th>Statut</th>
              {user?.role === 'ADMINISTRATEUR' && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {dons.length === 0 ? (
              <tr>
                <td colSpan={user?.role === 'ADMINISTRATEUR' ? 5 : 4}>
                  <div className="empty">
                    <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{width: '60px', height: '60px', margin: '0 auto 16px', display: 'block'}}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p>Aucun don ne correspond à votre recherche</p>
                  </div>
                </td>
              </tr>
            ) : (
              dons.map(don => (
                <tr key={don.id}>
                  <td>
                    <b>{don.categorie || "—"}</b>
                    {don.description && <><br /><small style={{ color: "var(--text-muted)", display: "inline-block", marginTop: "4px" }}>{don.description}</small></>}
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{don.quantite || 0}</span> {don.unite || ""}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14" style={{color: 'var(--text-muted)'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {don.localisation || don.ville || "—"}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                      {user?.role === 'ADMINISTRATEUR' ? (
                        <select
                          value={don.statut}
                          onChange={e => changerStatut(don.id, e.target.value)}
                          style={{ fontSize: "12px", padding: "5px 10px", background: "var(--bg-secondary)", border: "1px solid var(--border-glass)", borderRadius: "6px", color: "var(--text-primary)", cursor: "pointer", outline: "none", boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}
                        >
                          <option value="EN_ATTENTE">En attente</option>
                          <option value="PUBLIE">Publié</option>
                          <option value="VALIDE">Validé (Accepté)</option>
                          <option value="COLLECTE">Collecté</option>
                          <option value="DISTRIBUE">Distribué</option>
                          <option value="ANNULE">Annulé</option>
                        </select>
                      ) : null}
                      {badgeStatut(don.statut)}
                    </div>
                  </td>
                  {user?.role === 'ADMINISTRATEUR' && (
                    <td>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(don.id)} title="Modifier">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                        <button className="btn btn-red btn-sm" onClick={() => supprimer(don.id)} title="Supprimer">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  )}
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
              <span className="modal-title">{idEnCours ? "Modifier le don" : "Nouveau don"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal} style={{ padding: '4px 8px' }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Catégorie *</label>
                    <select required value={formData.categorie} onChange={e => setFormData({ ...formData, categorie: e.target.value })}>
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
                  <div className="form-group">
                    <label>Unité</label>
                    <select value={formData.unite} onChange={e => setFormData({ ...formData, unite: e.target.value })}>
                      <option value="kg">kg</option>
                      <option value="g">g</option>
                      <option value="L">Litre</option>
                      <option value="unité">unité</option>
                      <option value="boîte">boîte</option>
                      <option value="sac">sac</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Quantité *</label>
                  <input type="number" required min="0" placeholder="Ex: 20" value={formData.quantite} onChange={e => setFormData({ ...formData, quantite: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Ville / Localisation *</label>
                  <input type="text" required placeholder="Ex: Casablanca" value={formData.localisation} onChange={e => setFormData({ ...formData, localisation: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Description (optionnel)</label>
                  <textarea rows="3" placeholder="Détails supplémentaires concernant ce don..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}></textarea>
                </div>
                <div className="form-group">
                  <label>Date d'expiration *</label>
                  <input type="date" required value={formData.dateExpiration} onChange={e => setFormData({ ...formData, dateExpiration: e.target.value })} />
                </div>
                <div className="form-actions" style={{ marginTop: '24px' }}>
                  <button type="button" className="btn btn-white" onClick={fermerModal}>Annuler</button>
                  <button type="submit" className="btn btn-green">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{marginRight: '4px'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DonsPage
