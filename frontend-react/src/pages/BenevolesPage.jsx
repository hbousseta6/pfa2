import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function BenevolesPage() {
  const [benevoles, setBenevoles] = useState([])
  const [tousLesBenevoles, setTousLesBenevoles] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [recherche, setRecherche] = useState('')
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    disponibilite: 'Semaine',
    competencesInput: '',
    motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerBenevoles()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesBenevoles])

  const chargerBenevoles = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/benevoles')
      setTousLesBenevoles(data || [])
    } catch (error) {
      console.error("Erreur chargement bénévoles:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesBenevoles]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(b => 
        ((b.nom || "") + " " + (b.prenom || "") + " " + (b.email || "") + " " + (b.disponibilite || "") + " " + (b.competences ? b.competences.join(', ') : "")).toLowerCase().includes(rec)
      )
    }
    setBenevoles(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const b = tousLesBenevoles.find(x => x.id === id)
      if (b) {
        setIdEnCours(id)
        setFormData({
          nom: b.nom || '',
          prenom: b.prenom || '',
          email: b.email || '',
          telephone: b.telephone || '',
          disponibilite: b.disponibilite || 'Semaine',
          competencesInput: b.competences ? b.competences.join(', ') : '',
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
    
    // Convert comma-separated string to array
    const competencesArray = formData.competencesInput
      ? formData.competencesInput.split(',').map(c => c.trim()).filter(c => c.length > 0)
      : []

    const data = {
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      telephone: formData.telephone,
      disponibilite: formData.disponibilite,
      competences: competencesArray,
      role: "BENEVOLE",
    }

    try {
      if (idEnCours === null) {
        data.motDePasse = formData.motDePasse || "default123"
        data.estValide = true
        data.nbMissionsEffectuees = 0
        await apiService.post('/benevoles', data)
      } else {
        const existing = tousLesBenevoles.find(x => x.id === idEnCours)
        data.nbMissionsEffectuees = existing ? existing.nbMissionsEffectuees : 0
        await apiService.put(`/benevoles/${idEnCours}`, data)
      }
      fermerModal()
      chargerBenevoles()
    } catch (error) {
      alert(error.message || "Erreur lors de l'enregistrement.")
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce bénévole ?")) return
    try {
      await apiService.delete(`/benevoles/${id}`)
      chargerBenevoles()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesBenevoles.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Bénévoles</h1>
      <p className="subtitle">{benevoles.length} bénévole(s) enregistré(s)</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher par nom, email, compétences..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter un bénévole</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Disponibilité</th>
              <th>Compétences</th>
              <th>Missions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {benevoles.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <div className="empty">
                    <div className="empty-icon">—</div>
                    <p>Aucun bénévole trouvé</p>
                  </div>
                </td>
              </tr>
            ) : (
              benevoles.map(b => (
                <tr key={b.id}>
                  <td><b>{b.prenom || ""} {b.nom || ""}</b></td>
                  <td style={{fontSize:"13px"}}>{b.email || "—"}</td>
                  <td style={{fontSize:"13px"}}>{b.telephone || "—"}</td>
                  <td>
                    <span className={`badge ${b.disponibilite === 'Semaine' ? 'badge-blue' : b.disponibilite === 'Week-end' ? 'badge-green' : 'badge-orange'}`}>
                      {b.disponibilite || "Semaine"}
                    </span>
                  </td>
                  <td>
                    {b.competences && b.competences.length > 0 ? (
                      b.competences.map((c, i) => (
                        <span key={i} className="badge badge-gray" style={{marginRight:"4px", marginBottom:"4px", display:"inline-block", fontSize:"11px"}}>
                          {c}
                        </span>
                      ))
                    ) : (
                      <span style={{color:"var(--text-muted)"}}>Aucune</span>
                    )}
                  </td>
                  <td style={{fontSize:"13px", fontWeight:"600", textAlign:"center"}}>
                    {b.nbMissionsEffectuees ?? 0}
                  </td>
                  <td>
                    <div style={{display:"flex", gap:"6px"}}>
                      <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(b.id)}>Modifier</button>
                      <button className="btn btn-red btn-sm" onClick={() => supprimer(b.id)}>Supprimer</button>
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
              <span className="modal-title">{idEnCours ? "Modifier bénévole" : "Nouveau bénévole"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom *</label>
                    <input type="text" required placeholder="Ex: Benjelloun" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Prénom *</label>
                    <input type="text" required placeholder="Ex: Karim" value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" required placeholder="karim@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input type="text" placeholder="0612345678" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Disponibilité</label>
                    <select value={formData.disponibilite} onChange={e => setFormData({...formData, disponibilite: e.target.value})}>
                      <option value="Semaine">Semaine</option>
                      <option value="Week-end">Week-end</option>
                      <option value="Soirée">Soirée</option>
                      <option value="Tout temps">Tout temps</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Compétences (séparées par des virgules)</label>
                    <input type="text" placeholder="Ex: Distribution, Logistique, Cuisine" value={formData.competencesInput} onChange={e => setFormData({...formData, competencesInput: e.target.value})} />
                  </div>
                </div>
                {idEnCours === null && (
                  <div className="form-group">
                    <label>Mot de passe *</label>
                    <input type="password" placeholder="Mot de passe" value={formData.motDePasse} onChange={e => setFormData({...formData, motDePasse: e.target.value})} />
                  </div>
                )}
                <div className="form-actions" style={{marginTop: '20px'}}>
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

export default BenevolesPage
