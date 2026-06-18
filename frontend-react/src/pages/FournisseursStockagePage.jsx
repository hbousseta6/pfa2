import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function FournisseursStockagePage() {
  const [fournisseurs, setFournisseurs] = useState([])
  const [tousLesFournisseurs, setTousLesFournisseurs] = useState([])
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
    nomEntrepot: '',
    capaciteTotale: 1000.0,
    capaciteDisponible: 1000.0,
    adresseEntrepot: '',
    motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerFournisseurs()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesFournisseurs])

  const chargerFournisseurs = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/fournisseurs-stockage')
      setTousLesFournisseurs(data || [])
    } catch (error) {
      console.error("Erreur chargement fournisseurs de stockage:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesFournisseurs]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(f => 
        ((f.nom || "") + " " + (f.prenom || "") + " " + (f.email || "") + " " + (f.nomEntrepot || "")).toLowerCase().includes(rec)
      )
    }
    setFournisseurs(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const f = tousLesFournisseurs.find(x => x.id === id)
      if (f) {
        setIdEnCours(id)
        setFormData({
          nom: f.nom || '',
          prenom: f.prenom || '',
          email: f.email || '',
          telephone: f.telephone || '',
          nomEntrepot: f.nomEntrepot || '',
          capaciteTotale: f.capaciteTotale || 1000.0,
          capaciteDisponible: f.capaciteDisponible || 1000.0,
          adresseEntrepot: f.adresseEntrepot || '',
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
      capaciteTotale: Number(formData.capaciteTotale) || 0.0,
      capaciteDisponible: Number(formData.capaciteDisponible) || 0.0,
      role: "FOURNISSEUR_STOCKAGE"
    }

    try {
      if (idEnCours === null) {
        data.motDePasse = formData.motDePasse || "default123"
        data.estValide = true
        await apiService.post('/fournisseurs-stockage', data)
      } else {
        await apiService.put(`/fournisseurs-stockage/${idEnCours}`, data)
      }
      fermerModal()
      chargerFournisseurs()
    } catch (error) {
      alert("Erreur lors de l'enregistrement : " + error.message)
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ce fournisseur de stockage ?")) return
    try {
      await apiService.delete(`/fournisseurs-stockage/${id}`)
      chargerFournisseurs()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesFournisseurs.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Fournisseurs de Stockage</h1>
      <p className="subtitle">{fournisseurs.length} fournisseur(s) enregistré(s)</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher par nom, email, entrepôt..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter un fournisseur</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Nom de l'entrepôt</th>
              <th>Capacité Totale</th>
              <th>Capacité Dispo</th>
              <th>Adresse Entrepôt</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {fournisseurs.length === 0 ? (
              <tr>
                <td colSpan="8">
                  <div className="empty">
                    <div className="empty-icon">—</div>
                    <p>Aucun fournisseur trouvé</p>
                  </div>
                </td>
              </tr>
            ) : (
              fournisseurs.map(f => (
                <tr key={f.id}>
                  <td><b>{f.prenom || ""} {f.nom || ""}</b></td>
                  <td style={{fontSize:"13px"}}>{f.email || "—"}</td>
                  <td style={{fontSize:"13px"}}>{f.telephone || "—"}</td>
                  <td><b>{f.nomEntrepot || "—"}</b></td>
                  <td style={{fontSize:"13px"}}>{f.capaciteTotale || 0} kg</td>
                  <td style={{fontSize:"13px"}}>
                    <span className={`badge ${f.capaciteDisponible < 200 ? 'badge-red' : 'badge-green'}`}>
                      {f.capaciteDisponible || 0} kg
                    </span>
                  </td>
                  <td style={{fontSize:"13px", maxWidth:"150px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>{f.adresseEntrepot || "—"}</td>
                  <td>
                    <div style={{display:"flex", gap:"6px"}}>
                      <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(f.id)}>Modifier</button>
                      <button className="btn btn-red btn-sm" onClick={() => supprimer(f.id)}>Supprimer</button>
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
              <span className="modal-title">{idEnCours ? "Modifier fournisseur" : "Nouveau fournisseur"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom *</label>
                    <input type="text" required placeholder="Ex: Alaoui" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Prénom *</label>
                    <input type="text" required placeholder="Ex: Rachid" value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" required placeholder="rachid@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input type="text" placeholder="0612345678" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom de l'entrepôt *</label>
                    <input type="text" required placeholder="Ex: Entrepot Agdal Sec" value={formData.nomEntrepot} onChange={e => setFormData({...formData, nomEntrepot: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Adresse de l'entrepôt</label>
                    <input type="text" placeholder="Ex: Zone Industrielle, Salé" value={formData.adresseEntrepot} onChange={e => setFormData({...formData, adresseEntrepot: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Capacité Totale (kg) *</label>
                    <input type="number" required placeholder="Ex: 5000" value={formData.capaciteTotale} onChange={e => setFormData({...formData, capaciteTotale: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Capacité Disponible (kg) *</label>
                    <input type="number" required placeholder="Ex: 5000" value={formData.capaciteDisponible} onChange={e => setFormData({...formData, capaciteDisponible: e.target.value})} />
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

export default FournisseursStockagePage
