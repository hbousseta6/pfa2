import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function BeneficiairesPage() {
  const [beneficiaires, setBeneficiaires] = useState([])
  const [tousLesBeneficiaires, setTousLesBeneficiaires] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [recherche, setRecherche] = useState('')
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    nom: '', prenom: '', email: '', telephone: '', tailleFamille: '', situationSociale: '', adresse: '', motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerBeneficiaires()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesBeneficiaires])

  const chargerBeneficiaires = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/beneficiaires')
      setTousLesBeneficiaires(data || [])
    } catch (error) {
      console.error("Erreur chargement beneficiaires:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesBeneficiaires]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(b => 
        ((b.nom || "") + " " + (b.prenom || "") + " " + (b.email || "")).toLowerCase().includes(rec)
      )
    }
    setBeneficiaires(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const b = tousLesBeneficiaires.find(x => x.id === id)
      if (b) {
        setIdEnCours(id)
        setFormData({
          nom: b.nom || '',
          prenom: b.prenom || '',
          email: b.email || '',
          telephone: b.telephone || '',
          tailleFamille: b.tailleFamille || '',
          situationSociale: b.situationSociale || '',
          adresse: b.adresse || '',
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
      tailleFamille: Number(formData.tailleFamille) || null,
      role: "BENEFICIAIRE",
    }

    try {
      if (idEnCours === null) {
        data.motDePasse = formData.motDePasse || "default123"
        data.statut = "ACTIF"
        await apiService.post('/beneficiaires', data)
      } else {
        await apiService.put(`/beneficiaires/${idEnCours}`, data)
      }
      fermerModal()
      chargerBeneficiaires()
    } catch (error) {
      alert("Erreur lors de l'enregistrement.")
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce bénéficiaire ?")) return
    try {
      await apiService.delete(`/beneficiaires/${id}`)
      chargerBeneficiaires()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesBeneficiaires.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Bénéficiaires</h1>
      <p className="subtitle">{beneficiaires.length} bénéficiaire(s)</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher par nom ou email..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Nom complet</th><th>Email</th><th>Téléphone</th><th>Situation</th><th>Famille</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {beneficiaires.length === 0 ? (
              <tr><td colSpan="6"><div className="empty"><div className="empty-icon">—</div><p>Aucun bénéficiaire trouvé</p></div></td></tr>
            ) : (
              beneficiaires.map(b => (
                <tr key={b.id}>
                  <td><b>{b.prenom || ""} {b.nom || ""}</b></td>
                  <td style={{color:"var(--text-muted)", fontSize:"13px"}}>{b.email || "—"}</td>
                  <td style={{fontSize:"13px"}}>{b.telephone || "—"}</td>
                  <td style={{fontSize:"13px"}}>{b.situationSociale || "—"}</td>
                  <td style={{fontSize:"13px"}}>{b.tailleFamille ? b.tailleFamille + " pers." : "—"}</td>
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
              <span className="modal-title">{idEnCours ? "Modifier bénéficiaire" : "Nouveau bénéficiaire"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom *</label>
                    <input type="text" required placeholder="Ex: Alami" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Prénom *</label>
                    <input type="text" required placeholder="Ex: Sara" value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" required placeholder="exemple@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input type="text" placeholder="0612345678" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Taille de la famille</label>
                    <input type="number" min="1" placeholder="Ex: 4" value={formData.tailleFamille} onChange={e => setFormData({...formData, tailleFamille: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Situation sociale</label>
                  <select value={formData.situationSociale} onChange={e => setFormData({...formData, situationSociale: e.target.value})}>
                    <option value="">Choisir...</option>
                    <option>Personne seule</option>
                    <option>Famille monoparentale</option>
                    <option>Famille nombreuse</option>
                    <option>Personne âgée</option>
                    <option>Réfugié</option>
                    <option>Sans-abri</option>
                    <option>Handicapé</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Adresse</label>
                  <input type="text" placeholder="Ex: 12 rue des Oliviers, Casablanca" value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} />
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

export default BeneficiairesPage
