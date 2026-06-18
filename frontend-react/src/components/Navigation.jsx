import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

function Navigation() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const isActive = (path) => location.pathname === path ? "nav-btn active" : "nav-btn";

  if (!user) return null; // Ne pas afficher si non connecté

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR': return 'badge-red';
      case 'DONATEUR': return 'badge-green';
      case 'LIVREUR': return 'badge-blue';
      case 'BENEFICIAIRE': return 'badge-orange';
      case 'BENEVOLE': return 'badge-amber';
      default: return 'badge-gray';
    }
  };

  const formatRoleLabel = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR': return 'Admin';
      case 'DONATEUR': return 'Donateur';
      case 'LIVREUR': return 'Livreur';
      case 'BENEFICIAIRE': return 'Bénéficiaire';
      case 'BENEVOLE': return 'Bénévole';
      case 'ASSOCIATION': return 'Association';
      case 'FOURNISSEUR_STOCKAGE': return 'Stockage';
      default: return role;
    }
  };

  return (
    <nav className="navbar" style={{ display: 'flex', flexDirection: 'column', height: '100vh', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          Gestion<span>Dons</span>
        </Link>
        
        {/* Dashboard Accueil (Commun mais affiche le dashboard dynamique selon le rôle) */}
        <Link to="/" className={isActive("/")}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" /></svg>
          Tableau de bord
        </Link>
 
        {/* Liens spécifiques pour ADMINISTRATEUR */}
        {user.role === 'ADMINISTRATEUR' && (
          <>
            <Link to="/utilisateurs" className={isActive("/utilisateurs")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              Gestion Utilisateurs
            </Link>
            <Link to="/benevoles" className={isActive("/benevoles")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              Bénévoles
            </Link>
            <Link to="/donateurs" className={isActive("/donateurs")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Donateurs
            </Link>
            <Link to="/fournisseurs-stockage" className={isActive("/fournisseurs-stockage")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              Partenaires Stockage
            </Link>
            <Link to="/dons" className={isActive("/dons")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Dons Alimentaires
            </Link>
            <Link to="/beneficiaires" className={isActive("/beneficiaires")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              Bénéficiaires
            </Link>
            <Link to="/demandes-admin" className={isActive("/demandes-admin")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
              Demandes de Dons
            </Link>
            <Link to="/livreurs" className={isActive("/livreurs")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 001 1h2m4-3a2 2 0 00-2-2h-3V7a1 1 0 00-1-1H9" /></svg>
              Livreurs
            </Link>
            <Link to="/collectes" className={isActive("/collectes")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Collectes
            </Link>
            <Link to="/missions" className={isActive("/missions")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
              Missions
            </Link>
            <Link to="/stocks" className={isActive("/stocks")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Stocks
            </Link>
          </>
        )}
 
        {/* Liens spécifiques pour LIVREUR */}
        {user.role === 'LIVREUR' && (
          <>
            <Link to="/livraisons" className={isActive("/livraisons")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Missions de Livraison
            </Link>
            <Link to="/collectes" className={isActive("/collectes")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Collectes
            </Link>
          </>
        )}
 
        {/* Liens spécifiques pour DONATEUR */}
        {user.role === 'DONATEUR' && (
          <>
            <Link to="/dons" className={isActive("/dons")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Mes Dons
            </Link>
          </>
        )}
 
        {/* Liens spécifiques pour BENEFICIAIRE */}
        {user.role === 'BENEFICIAIRE' && (
          <>
            <Link to="/demandes-dons" className={isActive("/demandes-dons")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
              Mes Demandes
            </Link>
          </>
        )}
 
        {/* Liens spécifiques pour FOURNISSEUR_STOCKAGE */}
        {user.role === 'FOURNISSEUR_STOCKAGE' && (
          <>
            <Link to="/stocks" className={isActive("/stocks")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Mes Stocks
            </Link>
          </>
        )}
 
        {/* Liens spécifiques pour BENEVOLE */}
        {user.role === 'BENEVOLE' && (
          <>
            <Link to="/dons" className={isActive("/dons")}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px', minWidth: '16px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              Dons en cours
            </Link>
          </>
        )}
      </div>
 
      {/* Déconnexion en bas */}
      <div style={{
        marginTop: 'auto',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        width: '100%'
      }}>
        <button 
          onClick={logout} 
          className="btn btn-red btn-sm"
          style={{ 
            width: '100%', 
            justifyContent: 'center', 
            gap: '8px',
            fontWeight: '700',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5'
          }}
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14" style={{ minWidth: '14px' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          Déconnexion
        </button>
      </div>
    </nav>
  );
}

export default Navigation;
