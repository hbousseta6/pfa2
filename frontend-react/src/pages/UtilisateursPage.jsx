import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function UtilisateursPage() {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [tousLesUtilisateurs, setTousLesUtilisateurs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Filtres
  const [recherche, setRecherche] = useState('')
  const [filtreRole, setFiltreRole] = useState('TOUS')
  const [filtreStatut, setFiltreStatut] = useState('TOUS')

  // Modale d'édition
  const [showModal, setShowModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    role: '',
    estValide: false
  })

  useEffect(() => {
    chargerUtilisateurs()
  }, [])

  useEffect(() => {
    filtrer()
  }, [recherche, filtreRole, filtreStatut, tousLesUtilisateurs])

  const chargerUtilisateurs = async () => {
    try {
      setLoading(true)
      const data = await apiService.get('/administrateurs/utilisateurs')
      setTousLesUtilisateurs(data || [])
      setError('')
    } catch (err) {
      console.error("Erreur chargement utilisateurs:", err)
      setError("Impossible de récupérer la liste des utilisateurs.")
    } finally {
      setLoading(false)
    }
  };

  const filtrer = () => {
    let liste = [...tousLesUtilisateurs]

    // Filtrer par recherche textuelle
    if (recherche) {
      const query = recherche.toLowerCase()
      liste = liste.filter(u => 
        (u.nom || '').toLowerCase().includes(query) ||
        (u.prenom || '').toLowerCase().includes(query) ||
        (u.email || '').toLowerCase().includes(query) ||
        (u.telephone || '').toLowerCase().includes(query)
      )
    }

    // Filtrer par rôle
    if (filtreRole !== 'TOUS') {
      liste = liste.filter(u => u.role === filtreRole)
    }

    // Filtrer par statut
    if (filtreStatut !== 'TOUS') {
      const targetVal = filtreStatut === 'VALIDES';
      liste = liste.filter(u => u.estValide === targetVal);
    }

    setUtilisateurs(liste)
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR': return 'badge-red'
      case 'DONATEUR': return 'badge-green'
      case 'LIVREUR': return 'badge-blue'
      case 'BENEFICIAIRE': return 'badge-orange'
      case 'BENEVOLE': return 'badge-amber'
      case 'ASSOCIATION': return 'badge-green'
      case 'FOURNISSEUR_STOCKAGE': return 'badge-gray'
      default: return 'badge-gray'
    }
  }

  const formatRoleLabel = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR': return 'Admin'
      case 'DONATEUR': return 'Donateur'
      case 'LIVREUR': return 'Livreur'
      case 'BENEFICIAIRE': return 'Bénéficiaire'
      case 'BENEVOLE': return 'Bénévole'
      case 'ASSOCIATION': return 'Association'
      case 'FOURNISSEUR_STOCKAGE': return 'Stockage'
      default: return role
    }
  }

  const handleToggleValidation = async (user) => {
    try {
      setError('')
      setSuccess('')
      if (user.estValide) {
        // Bloquer
        await apiService.patch(`/administrateurs/bloquer-compte/${user.id}`)
        showFeedback(`Le compte de ${user.prenom} ${user.nom} a été suspendu.`)
      } else {
        // Valider
        await apiService.patch(`/administrateurs/valider-compte/${user.id}`)
        showFeedback(`Le compte de ${user.prenom} ${user.nom} a été validé.`)
      }
      chargerUtilisateurs()
    } catch (err) {
      setError("Erreur lors de la modification du statut : " + err.message)
    }
  }

  const showFeedback = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 4000)
  }

  const handleEditClick = (user) => {
    setSelectedUser(user)
    setFormData({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      telephone: user.telephone || '',
      role: user.role || '',
      estValide: user.estValide || false
    })
    setShowModal(true)
  }

  const handleModalSubmit = async (e) => {
    e.preventDefault()
    try {
      setError('')
      setSuccess('')
      const updatedData = {
        ...selectedUser,
        ...formData
      }
      await apiService.put(`/administrateurs/utilisateurs/${selectedUser.id}`, updatedData)
      setShowModal(false)
      showFeedback(`Utilisateur ${formData.prenom} ${formData.nom} mis à jour avec succès.`)
      chargerUtilisateurs()
    } catch (err) {
      setError("Erreur lors de la mise à jour : " + err.message)
    }
  }

  const handleDeleteClick = async (user) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement le compte de ${user.prenom} ${user.nom} ? Cette action est irréversible.`)) {
      return
    }
    try {
      setError('')
      setSuccess('')
      await apiService.delete(`/administrateurs/utilisateurs/${user.id}`)
      showFeedback(`Utilisateur ${user.prenom} ${user.nom} supprimé avec succès.`)
      chargerUtilisateurs()
    } catch (err) {
      setError("Erreur lors de la suppression : " + err.message)
    }
  }

  // Calcul des statistiques rapides
  const stats = {
    total: tousLesUtilisateurs.length,
    valides: tousLesUtilisateurs.filter(u => u.estValide).length,
    enAttente: tousLesUtilisateurs.filter(u => !u.estValide).length,
    admins: tousLesUtilisateurs.filter(u => u.role === 'ADMINISTRATEUR').length
  }

  return (
    <div className="page">
      <h1>Gestion des Utilisateurs</h1>
      <p className="subtitle">Consultez, modifiez et validez les comptes utilisateurs de l'application.</p>

      {success && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'var(--green-bg)',
          color: '#3ba876',
          border: '1px solid rgba(110, 201, 159, 0.2)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          fontWeight: '500',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>✅</span> {success}
        </div>
      )}

      {error && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'var(--red-bg)',
          color: '#d46a6a',
          border: '1px solid rgba(240, 142, 142, 0.2)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          fontWeight: '500',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Cartes KPI */}
      <div className="stats">
        <div className="stat">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">Total Utilisateurs</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: '#3ba876' }}>{stats.valides}</div>
          <div className="stat-label">Comptes Validés</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--orange)' }}>{stats.enAttente}</div>
          <div className="stat-label">En Attente / Bloqués</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--red)' }}>{stats.admins}</div>
          <div className="stat-label">Administrateurs</div>
        </div>
      </div>

      {/* Toolbar de recherche et filtrage */}
      <div className="toolbar" style={{ marginBottom: '20px' }}>
        <div className="search-wrapper" style={{ flex: 2 }}>
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Rechercher par nom, email, téléphone..." 
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ margin: 0, minWidth: '150px' }}>
          <select value={filtreRole} onChange={(e) => setFiltreRole(e.target.value)}>
            <option value="TOUS">Tous les rôles</option>
            <option value="ADMINISTRATEUR">Administrateurs</option>
            <option value="DONATEUR">Donateurs</option>
            <option value="LIVREUR">Livreurs</option>
            <option value="BENEFICIAIRE">Bénéficiaires</option>
            <option value="BENEVOLE">Bénévoles</option>
            <option value="ASSOCIATION">Associations</option>
            <option value="FOURNISSEUR_STOCKAGE">Fournisseurs Stockage</option>
          </select>
        </div>
        <div className="form-group" style={{ margin: 0, minWidth: '150px' }}>
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="TOUS">Tous les statuts</option>
            <option value="VALIDES">Comptes Validés</option>
            <option value="ATTENTE">En Attente / Suspendus</option>
          </select>
        </div>
      </div>

      {/* Liste des utilisateurs sous forme de cartes élégantes */}
      <div className="cards-grid">
        {loading ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Chargement de la liste des utilisateurs...
          </div>
        ) : utilisateurs.length === 0 ? (
          <div className="empty" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-icon">👥</div>
            <p>Aucun utilisateur trouvé correspondant à vos critères de filtrage.</p>
          </div>
        ) : (
          utilisateurs.map((u) => (
            <div key={u.id} className="item-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="item-card-header" style={{ marginBottom: '8px' }}>
                  <div>
                    <div className="item-card-name" style={{ fontSize: '16px' }}>{u.prenom} {u.nom}</div>
                    <div className="item-card-email" style={{ marginTop: '2px' }}>{u.email}</div>
                  </div>
                  <span className={`badge ${getRoleBadge(u.role)}`}>
                    {formatRoleLabel(u.role)}
                  </span>
                </div>
                <div className="item-card-info" style={{ margin: '8px 0', fontSize: '13px' }}>
                  <div>📞 {u.telephone || 'Non renseigné'}</div>
                  <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Statut :{' '}
                    <span className={`badge ${u.estValide ? 'badge-green' : 'badge-orange'}`} style={{ padding: '2px 8px', borderRadius: '4px' }}>
                      {u.estValide ? 'Validé' : 'En attente'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="item-card-actions" style={{ marginTop: '16px', display: 'flex', gap: '6px', width: '100%' }}>
                {u.role !== 'ADMINISTRATEUR' && (
                  <button 
                    onClick={() => handleToggleValidation(u)} 
                    className={`btn ${u.estValide ? 'btn-white' : 'btn-green'} btn-sm`}
                    style={{ flex: 1.2, fontSize: '11.5px', justifyContent: 'center' }}
                  >
                    {u.estValide ? '🚫 Bloquer' : '✅ Valider'}
                  </button>
                )}
                <button 
                  onClick={() => handleEditClick(u)} 
                  className="btn btn-white btn-sm"
                  style={{ flex: 0.8, fontSize: '11.5px', justifyContent: 'center' }}
                >
                  ✏️ Modif
                </button>
                {u.role !== 'ADMINISTRATEUR' && (
                  <button 
                    onClick={() => handleDeleteClick(u)} 
                    className="btn btn-red btn-sm"
                    style={{ flex: 0.6, fontSize: '11.5px', justifyContent: 'center', padding: '6px' }}
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal d'édition en verre dépoli */}
      {showModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-head">
              <span className="modal-title">Modifier l'utilisateur</span>
              <button className="btn btn-white btn-sm" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleModalSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Prénom *</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.prenom} 
                      onChange={e => setFormData({ ...formData, prenom: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Nom *</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.nom} 
                      onChange={e => setFormData({ ...formData, nom: e.target.value })} 
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Adresse Email *</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email} 
                    onChange={e => setFormData({ ...formData, email: e.target.value })} 
                  />
                </div>

                <div className="form-group">
                  <label>Numéro de Téléphone</label>
                  <input 
                    type="tel" 
                    value={formData.telephone} 
                    onChange={e => setFormData({ ...formData, telephone: e.target.value })} 
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Rôle de l'utilisateur</label>
                    <select 
                      value={formData.role} 
                      onChange={e => setFormData({ ...formData, role: e.target.value })}
                    >
                      <option value="ADMINISTRATEUR">Administrateur</option>
                      <option value="DONATEUR">Donateur</option>
                      <option value="LIVREUR">Livreur</option>
                      <option value="BENEFICIAIRE">Bénéficiaire</option>
                      <option value="BENEVOLE">Bénévole</option>
                      <option value="ASSOCIATION">Association</option>
                      <option value="FOURNISSEUR_STOCKAGE">Fournisseur Stockage</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Statut de Validation</label>
                    <select 
                      value={formData.estValide ? 'VALID' : 'PENDING'} 
                      onChange={e => setFormData({ ...formData, estValide: e.target.value === 'VALID' })}
                    >
                      <option value="VALID">Compte Validé</option>
                      <option value="PENDING">En Attente / Suspendu</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions" style={{ marginTop: '20px' }}>
                  <button type="button" className="btn btn-white" onClick={() => setShowModal(false)}>Annuler</button>
                  <button type="submit" className="btn btn-green">Sauvegarder les modifications</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UtilisateursPage
