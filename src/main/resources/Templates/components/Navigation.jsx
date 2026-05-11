import { Link } from 'react-router-dom'

// Composant réutilisable pour la barre de navigation
function Navigation() {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          Gestion<span>Dons</span>
        </Link>
        
        <div className="nav-links">
          <Link to="/" className="nav-btn">Accueil</Link>
          <Link to="/dons" className="nav-btn">Dons</Link>
          <Link to="/livreurs" className="nav-btn">Livreurs</Link>
          <Link to="/missions" className="nav-btn">Missions</Link>
          <Link to="/collectes" className="nav-btn">Collectes</Link>
          <Link to="/beneficiaires" className="nav-btn">Bénéficiaires</Link>
        </div>
      </div>
    </nav>
  )
}

export default Navigation
