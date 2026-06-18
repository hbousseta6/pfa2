import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function AssociationsPage() {
  const [associations, setAssociations] = useState([])
  const [tousLesAssociations, setTousLesAssociations] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [recherche, setRecherche] = useState('')
  
  // Modale
  const [showModal, setShowModal] = useState(false)
  const [idEnCours, setIdEnCours] = useState(null)
  
  const initialFormState = {
    nomAssociation: '',
    numeroAgrement: '',
    zoneGeographique: '',
    adresse: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    motDePasse: ''
  }
  const [formData, setFormData] = useState(initialFormState)

  useEffect(() => {
    chargerAssociations()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, tousLesAssociations])

  const chargerAssociations = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/associations')
      setTousLesAssociations(data || [])
    } catch (error) {
      console.error("Erreur chargement associations:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtrer = () => {
    let liste = [...tousLesAssociations]
    if (recherche) {
      const rec = recherche.toLowerCase()
      liste = liste.filter(a => 
        ((a.nomAssociation || "") + " " + (a.numeroAgrement || "") + " " + (a.zoneGeographique || "") + " " + (a.email || "")).toLowerCase().includes(rec)
      )
    }
    setAssociations(liste)
  }

  const ouvrirModal = (id = null) => {
    if (id) {
      const a = tousLesAssociations.find(x => x.id === id)
      if (a) {
        setIdEnCours(id)
        setFormData({
          nomAssociation: a.nomAssociation || '',
          numeroAgrement: a.numeroAgrement || '',
          zoneGeographique: a.zoneGeographique || '',
          adresse: a.adresse || '',
          nom: a.nom || '',
          prenom: a.prenom || '',
          email: a.email || '',
          telephone: a.telephone || '',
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
      role: "ASSOCIATION",
    }

    try {
      if (idEnCours === null) {
        data.motDePasse = formData.motDePasse || "default123"
        data.estValide = true
        await apiService.post('/associations', data)
      } else {
        await apiService.put(`/associations/${idEnCours}`, data)
      }
      fermerModal()
      chargerAssociations()
    } catch (error) {
      alert(error.message || "Erreur lors de l'enregistrement.")
    }
  }

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette association ?")) return
    try {
      await apiService.delete(`/associations/${id}`)
      chargerAssociations()
    } catch (error) {
      alert("Erreur lors de la suppression.")
    }
  }

  if (loading && tousLesAssociations.length === 0) return <div className="page"><p className="subtitle">Chargement...</p></div>

  return (
    <div className="page">
      <h1>Associations</h1>
      <p className="subtitle">{associations.length} association(s) enregistrée(s)</p>

      <div className="toolbar">
        <input 
          type="text" 
          placeholder="Rechercher par nom, agrément, zone..." 
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
        />
        <button className="btn btn-green" onClick={() => ouvrirModal()}>+ Ajouter une association</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Nom de l'association</th>
              <th>N° Agrément</th>
              <th>Contact principal</th>
              <th>Email / Téléphone</th>
              <th>Zone / Adresse</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {associations.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <div className="empty">
                    <div className="empty-icon">—</div>
                    <p>Aucune association trouvée</p>
                  </div>
                </td>
              </tr>
            ) : (
              associations.map(a => (
                <tr key={a.id}>
                  <td><b>{a.nomAssociation || "—"}</b></td>
                  <td style={{fontSize:"13px"}}>{a.numeroAgrement || "—"}</td>
                  <td>{a.prenom || ""} {a.nom || ""}</td>
                  <td style={{fontSize:"13px"}}>
                    <div>{a.email || "—"}</div>
                    <div style={{color:"var(--text-muted)", marginTop:"2px"}}>{a.telephone || "—"}</div>
                  </td>
                  <td style={{fontSize:"13px"}}>
                    <span className="badge badge-green">{a.zoneGeographique || "—"}</span>
                    {a.adresse && <div style={{color:"var(--text-muted)", marginTop:"4px"}}>{a.adresse}</div>}
                  </td>
                  <td>
                    <div style={{display:"flex", gap:"6px"}}>
                      <button className="btn btn-white btn-sm" onClick={() => ouvrirModal(a.id)}>Modifier</button>
                      <button className="btn btn-red btn-sm" onClick={() => supprimer(a.id)}>Supprimer</button>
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
              <span className="modal-title">{idEnCours ? "Modifier association" : "Nouvelle association"}</span>
              <button className="btn btn-white btn-sm" onClick={fermerModal}>x</button>
            </div>
            <div className="modal-body">
              <form onSubmit={sauvegarder}>
                <h3 style={{marginTop: 0, marginBottom: '12px', fontSize: '14px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '6px', color: 'var(--primary)'}}>Informations Association</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom de l'association *</label>
                    <input type="text" required placeholder="Ex: Association Solidarité" value={formData.nomAssociation} onChange={e => setFormData({...formData, nomAssociation: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Numéro d'agrément *</label>
                    <input type="text" required placeholder="Ex: AGR-12345" value={formData.numeroAgrement} onChange={e => setFormData({...formData, numeroAgrement: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Zone géographique *</label>
                    <input type="text" required placeholder="Ex: Rabat, Casablanca" value={formData.zoneGeographique} onChange={e => setFormData({...formData, zoneGeographique: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Adresse physique</label>
                    <input type="text" placeholder="Ex: 12 Rue de la Paix" value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} />
                  </div>
                </div>

                <h3 style={{marginTop: '16px', marginBottom: '12px', fontSize: '14px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '6px', color: 'var(--primary)'}}>Contact Principal & Connexion</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nom du contact *</label>
                    <input type="text" required placeholder="Nom" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Prénom du contact *</label>
                    <input type="text" required placeholder="Prénom" value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" required placeholder="contact@association.org" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input type="text" placeholder="0612345678" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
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

export default AssociationsPage
