import { useState } from 'react'

// Page d'accueil du projet - c'est la première page que les utilisateurs verront
function Dashboard() {
  // État pour le compteur
  const [compteur, setCompteur] = useState(0)

  // Les statistiques de votre plateforme
  const stats = [
    { label: 'Dons', nombre: 145 },
    { label: 'Bénéficiaires', nombre: 89 },
    { label: 'Livreurs', nombre: 23 },
    { label: 'Missions', nombre: 67 },
  ]

  return (
    <div className="page">
      <h1>🏠 Tableau de Bord</h1>
      <p className="subtitle">Bienvenue sur la plateforme de gestion des dons</p>

      {/* Section des statistiques */}
      <div className="stats">
        {stats.map((stat, index) => (
          <div key={index} className="stat">
            <div className="stat-num">{stat.nombre}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Section d'exemple interactif */}
      <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Exemple React - Compteur</h2>
        <p style={{ fontSize: '24px', margin: '20px 0' }}>
          Vous avez cliqué <b>{compteur}</b> fois
        </p>
        <button 
          className="btn btn-green" 
          onClick={() => setCompteur(compteur + 1)}
        >
          ➕ Cliquez ici
        </button>
        <button 
          className="btn btn-red" 
          onClick={() => setCompteur(0)}
          style={{ marginLeft: '10px' }}
        >
          🔄 Réinitialiser
        </button>
      </div>

      {/* Section d'information */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📚 Comment ça marche ?</h3>
        </div>
        <div style={{ padding: '20px' }}>
          <p>
            <strong>Bienvenue dans votre application React !</strong>
          </p>
          <p style={{ marginTop: '10px', color: '#666' }}>
            Cette application vous permet de gérer :
          </p>
          <ul style={{ marginTop: '10px', marginLeft: '20px', lineHeight: '1.8' }}>
            <li>🎁 Les dons reçus</li>
            <li>❤️ Les bénéficiaires</li>
            <li>🚚 Les livreurs et leurs tournées</li>
            <li>📋 Les missions de distribution</li>
            <li>📦 Les collectes d'aliments</li>
          </ul>
          <p style={{ marginTop: '15px', fontSize: '13px', color: '#888' }}>
            Utilisez le menu de navigation pour accéder à chaque section.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
