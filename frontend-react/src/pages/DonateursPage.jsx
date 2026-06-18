import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function DonateursPage() {
  const [donateurs, setDonateurs] = useState([])
  const [tousLesDonateurs, setTousLesDonateurs] = useState([])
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
    adresse: '',
    typeOrganisation: 'PARTICULIER',
    siret: '',
    motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerDonateurs()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesDonateurs])

  const chargerDonateurs = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/donateurs')
      setTousLesDonateurs(data || [])
    } catch (error) {
      console.error("Erreur chargement donateurs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesDonateurs]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(d => 
        ((d.nom || "") + " " + (d.prenom || "") + " " + (d.email || "") + " " + (d.typeOrganisation || "")).toLowerCase().includes(rec)
      )
    }
    setDonateurs(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const d = tousLesDonateurs.find(x => x.id === id)
      if (d) {
        setIdEnCours(id)
        setFormData({
          nom: d.nom || '',
          prenom: d.prenom || '',
          email: d.email || '',
          telephone: d.telephone || '',
          adresse: d.adresse || '',
          typeOrganisation: d.typeOrganisation || 'PARTICULIER',
          siret: d.siret || '',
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
      role: "DONATEUR"
    }

    try {
      if (idEnCours === null) {
        data.motDePasse = formData.motDePasse || "default123"
        data.estValide = true
        await apiService.post('/donateurs', data)
      } else {
        await apiService.put(`/donateurs/${idEnCours}`, data)
      }
      fermerModal()
      chargerDonateurs()
    } catch (error) {
      alert("Erreur lors de l'enregistrement : " + error.message)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce donateur ?")) return
    try {
      await apiService.delete(`/donateurs/${id}`)
      chargerDonateurs()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesDonateurs.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Donateurs</h1>
      <p className="subtitle">{donateurs.length} donateur(s) enregistré(s)</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher par nom, email, type..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter un donateur</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Type d'organisation</th>
              <th>Siret</th>
              <th>Adresse</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {donateurs.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <div className="empty">
                    <div className="empty-icon">—</div>
                    <p>Aucun donateur trouvé</p>
                  </div>
                </td>
              </tr>
            ) : (
              donateurs.map(d => (
                <tr key={d.id}>
                  <td><b>{d.prenom || ""} {d.nom || ""}</b></td>
                  <td style={{fontSize:"13px"}}>{d.email || "—"}</td>
                  <td style={{fontSize:"13px"}}>{d.telephone || "—"}</td>
                  <td>
                    <span className={`badge ${d.typeOrganisation === 'ENTREPRISE' ? 'badge-blue' : 'badge-green'}`}>
                      {d.typeOrganisation || "PARTICULIER"}
                    </span>
                  </td>
                  <td style={{fontSize:"13px"}}>{d.siret || "—"}</td>
                  <td style={{fontSize:"13px", maxWidth:"150px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>{d.adresse || "—"}</td>
                  <td>
                    <div style={{display:"flex", gap:"6px"}}>
                      <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(d.id)}>Modifier</button>
                      <button className="btn btn-red btn-sm" onClick={() => supprimer(d.id)}>Supprimer</button>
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
              <span className="modal-title">{idEnCours ? "Modifier donateur" : "Nouveau donateur"}</span>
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
                    <label>Type d'organisation</label>
                    <select value={formData.typeOrganisation} onChange={e => setFormData({...formData, typeOrganisation: e.target.value})}>
                      <option value="PARTICULIER">Particulier</option>
                      <option value="ENTREPRISE">Entreprise</option>
                      <option value="COMMERCE">Commerce</option>
                      <option value="RESTAURANT">Restaurant</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Siret (si entreprise/commerce)</label>
                    <input type="text" placeholder="12345678900012" value={formData.siret} onChange={e => setFormData({...formData, siret: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Adresse de collecte par défaut</label>
                  <input type="text" placeholder="Ex: 45 rue Ibn Sina, Agdal, Rabat" value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} />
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

export default DonateursPage
