import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function LivreursPage() {
  const [livreurs, setLivreurs] = useState([])
  const [tousLesLivreurs, setTousLesLivreurs] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [recherche, setRecherche] = useState('')
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    nom: '', prenom: '', email: '', telephone: '', vehicule: '', permisCategorie: '', motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerLivreurs()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesLivreurs])

  const chargerLivreurs = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/livreurs')
      setTousLesLivreurs(data || [])
    } catch (error) {
      console.error("Erreur chargement livreurs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesLivreurs]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(l => 
        ((l.nom || "") + " " + (l.prenom || "") + " " + (l.vehicule || "")).toLowerCase().includes(rec)
      )
    }
    setLivreurs(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const l = tousLesLivreurs.find(x => x.id === id)
      if (l) {
        setIdEnCours(id)
        setFormData({
          nom: l.nom || '',
          prenom: l.prenom || '',
          email: l.email || '',
          telephone: l.telephone || '',
          vehicule: l.vehicule || '',
          permisCategorie: l.permisCategorie || '',
          motDePasse: ''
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
      role: "LIVREUR",
    }

    try {
      if (idEnCours === null) {
        data.disponible = true
        data.motDePasse = formData.motDePasse || "default123"
        await apiService.post('/livreurs', data)
      } else {
        await apiService.put(`/livreurs/${idEnCours}`, data)
      }
      fermerModal()
      chargerLivreurs()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const toggleDispo = async (id, currentDispo) => {
    try {
      await apiService.patch(`/livreurs/${id}/disponibilite?disponible=${!currentDispo}`)
      chargerLivreurs()
    } catch (error) {
      console.error("Erreur toggle dispo:", error)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce livreur ?")) return
    try {
      await apiService.delete(`/livreurs/${id}`)
      chargerLivreurs()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesLivreurs.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Livreurs</h1>
      <p className="subtitle">{livreurs.filter(l=>l.disponible).length} disponible(s) sur {livreurs.length} total</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter un livreur</button>
      </div>

      <div className="cards-grid">
        {livreurs.length === 0 ? (
          <div className="empty" style={{gridColumn:"1/-1"}}><div className="empty-icon">—</div><p>Aucun livreur</p></div>
        ) : (
          livreurs.map(l => (
            <div key={l.id} className="item-card">
              <div className="item-card-header">
                <div>
                  <div className="item-card-name">{l.prenom || ""} {l.nom || ""}</div>
                  <div className="item-card-email">{l.email || "—"}</div>
                </div>
                <span className={`badge ${l.disponible ? 'badge-green' : 'badge-gray'}`}>
                  {l.disponible ? "Disponible" : "Indisponible"}
                </span>
              </div>
              <div className="item-card-info">
                {l.vehicule || "—"} &nbsp;|&nbsp; {l.telephone || "—"}
              </div>
              <div className="item-card-actions">
                <button 
                  className="btn btn-white btn-sm" 
                  style={{flex:1, justifyContent:"center"}}
                  onClick={() => toggleDispo(l.id, l.disponible)}
                >
                  {l.disponible ? "Marquer indispo" : "Marquer dispo"}
                </button>
                <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(l.id)}>Modifier</button>
                <button className="btn btn-red btn-sm" onClick={() => supprimer(l.id)}>Supprimer</button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && fermerModal()}>
          <div className="modal">
            <div className="modal-head">
              <span className="modal-title">{idEnCours ? "Modifier livreur" : "Nouveau livreur"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom *</label>
                    <input type="text" required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Prénom *</label>
                    <input type="text" required value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input type="text" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Véhicule</label>
                    <select value={formData.vehicule} onChange={e => setFormData({...formData, vehicule: e.target.value})}>
                      <option value="">Choisir...</option>
                      <option>Voiture</option>
                      <option>Moto</option>
                      <option>Camion</option>
                      <option>Vélo</option>
                      <option>À pied</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Catégorie de permis</label>
                  <select value={formData.permisCategorie} onChange={e => setFormData({...formData, permisCategorie: e.target.value})}>
                    <option value="">—</option>
                    <option>A</option><option>B</option><option>C</option>
                    <option>D</option><option>BE</option><option>CE</option>
                  </select>
                </div>
                {idEnCours === null && (
                  <div className="form-group">
                    <label>Mot de passe *</label>
                    <input type="password" placeholder="Mot de passe" value={formData.motDePasse} onChange={e => setFormData({...formData, motDePasse: e.target.value})} />
                  </div>
                )}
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

export default LivreursPage
