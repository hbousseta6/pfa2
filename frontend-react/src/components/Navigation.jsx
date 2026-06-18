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
          <span style={{ fontSize: '16px' }}>📊</span> Tableau de bord
        </Link>

        {/* Liens spécifiques pour ADMINISTRATEUR */}
        {user.role === 'ADMINISTRATEUR' && (
          <>
            <Link to="/utilisateurs" className={isActive("/utilisateurs")}>
              <span style={{ fontSize: '16px' }}>👥</span> Gestion Utilisateurs
            </Link>
            <Link to="/benevoles" className={isActive("/benevoles")}>
              <span style={{ fontSize: '16px' }}>🧡</span> Bénévoles
            </Link>
            <Link to="/donateurs" className={isActive("/donateurs")}>
              <span style={{ fontSize: '16px' }}>🎁</span> Donateurs
            </Link>
            <Link to="/fournisseurs-stockage" className={isActive("/fournisseurs-stockage")}>
              <span style={{ fontSize: '16px' }}>🏢</span> Partenaires Stockage
            </Link>
            <Link to="/dons" className={isActive("/dons")}>
              <span style={{ fontSize: '16px' }}>🎁</span> Dons Alimentaires
            </Link>
            <Link to="/beneficiaires" className={isActive("/beneficiaires")}>
              <span style={{ fontSize: '16px' }}>👥</span> Bénéficiaires
            </Link>
            <Link to="/demandes-admin" className={isActive("/demandes-admin")}>
              <span style={{ fontSize: '16px' }}>📝</span> Demandes de Dons
            </Link>
            <Link to="/livreurs" className={isActive("/livreurs")}>
              <span style={{ fontSize: '16px' }}>🚚</span> Livreurs
            </Link>
            <Link to="/collectes" className={isActive("/collectes")}>
              <span style={{ fontSize: '16px' }}>📅</span> Collectes
            </Link>
            <Link to="/missions" className={isActive("/missions")}>
              <span style={{ fontSize: '16px' }}>🗂️</span> Missions
            </Link>
            <Link to="/stocks" className={isActive("/stocks")}>
              <span style={{ fontSize: '16px' }}>📦</span> Stocks
            </Link>
          </>
        )}

        {/* Liens spécifiques pour LIVREUR */}
        {user.role === 'LIVREUR' && (
          <>
            <Link to="/livraisons" className={isActive("/livraisons")}>
              <span style={{ fontSize: '16px' }}>📦</span> Missions de Livraison
            </Link>
            <Link to="/collectes" className={isActive("/collectes")}>
              <span style={{ fontSize: '16px' }}>🚛</span> Collectes
            </Link>
          </>
        )}

        {/* Liens spécifiques pour DONATEUR */}
        {user.role === 'DONATEUR' && (
          <>
            <Link to="/dons" className={isActive("/dons")}>
              <span style={{ fontSize: '16px' }}>🎁</span> Mes Dons
            </Link>
          </>
        )}

        {/* Liens spécifiques pour BENEFICIAIRE */}
        {user.role === 'BENEFICIAIRE' && (
          <>
            <Link to="/demandes-dons" className={isActive("/demandes-dons")}>
              <span style={{ fontSize: '16px' }}>📝</span> Mes Demandes
            </Link>
            <Link to="/stocks" className={isActive("/stocks")}>
              <span style={{ fontSize: '16px' }}>📦</span> Stocks Disponibles
            </Link>
          </>
        )}

        {/* Liens spécifiques pour FOURNISSEUR_STOCKAGE */}
        {user.role === 'FOURNISSEUR_STOCKAGE' && (
          <>
            <Link to="/stocks" className={isActive("/stocks")}>
              <span style={{ fontSize: '16px' }}>📦</span> Mes Stocks
            </Link>
          </>
        )}

        {/* Liens spécifiques pour BENEVOLE */}
        {user.role === 'BENEVOLE' && (
          <>
            <Link to="/dons" className={isActive("/dons")}>
              <span style={{ fontSize: '16px' }}>🎁</span> Dons en cours
            </Link>
          </>
        )}
      </div>

      {/* Carte profil utilisateur et déconnexion en bas */}
      <div style={{
        marginTop: 'auto',
        paddingTop: '16px',
        borderTop: '1px solid var(--border-glass)',
        width: '100%'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          padding: '4px 6px'
        }}>
          <div>
            <div style={{
              fontWeight: '700',
              fontSize: '14px',
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              👤 {user.prenom} {user.nom}
            </div>
            <div style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              marginTop: '2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              marginBottom: '8px'
            }}>
              {user.email}
            </div>
            <span className={`badge ${getRoleBadge(user.role)}`} style={{ display: 'inline-block' }}>
              {formatRoleLabel(user.role)}
            </span>
          </div>

          <button 
            onClick={logout} 
            className="btn btn-red btn-sm"
            style={{ 
              width: '100%', 
              justifyContent: 'center', 
              gap: '6px',
              fontWeight: '600'
            }}
          >
            <span>🚪</span> Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
