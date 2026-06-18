import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useAuth } from '../services/AuthContext';
import AdminDashboard from './AdminDashboard';
import LivreurDashboard from './LivreurDashboard';
import DonateurDashboard from './DonateurDashboard';
import BenevoleDashboard from './BenevoleDashboard';
import FournisseurStockageDashboard from './FournisseurStockageDashboard';
import DemandesBeneficiairePage from './DemandesBeneficiairePage';

// Vue fallback pour les autres rôles (Bénévoles, Associations, etc.)
function DefaultDashboardView() {
  const [stats, setStats] = useState({
    dons: 0,
    beneficiaires: 0,
    livreurs: 0,
    stocks: 0
  });
  const [derniersDons, setDerniersDons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chargerDashboard();
  }, []);

  const chargerDashboard = async () => {
    try {
      setLoading(true);
      const [donsData, beneficiairesData, livreursData, stocksData] = await Promise.all([
        apiService.get('/dons'),
        apiService.get('/beneficiaires'),
        apiService.get('/livreurs'),
        apiService.get('/stocks')
      ]);

      setStats({
        dons: donsData ? donsData.length : 0,
        beneficiaires: beneficiairesData ? beneficiairesData.length : 0,
        livreurs: livreursData ? livreursData.filter(l => l.disponible).length : 0,
        stocks: stocksData ? stocksData.length : 0
      });

      if (donsData && donsData.length > 0) {
        setDerniersDons(donsData.slice(-5).reverse());
      }
    } catch (error) {
      console.error("Erreur chargement dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const badgeStatut = (statut) => {
    const classes = { PUBLIE: "badge-green", VALIDE: "badge-blue", COLLECTE: "badge-orange", DISTRIBUE: "badge-gray", ANNULE: "badge-red" };
    const labels = { PUBLIE: "Publié", VALIDE: "Validé", COLLECTE: "Collecté", DISTRIBUE: "Distribué", ANNULE: "Annulé" };
    return <span className={`badge ${classes[statut] || 'badge-gray'}`}>{labels[statut] || statut}</span>;
  };

  if (loading) {
    return <div className="page"><p className="subtitle">Chargement du tableau de bord...</p></div>;
  }

  return (
    <div className="page">
      <h1>Tableau de bord</h1>
      <p className="subtitle">Vue d'ensemble de la plateforme GestionDons</p>

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{stats.dons}</div>
          <div className="stat-label">Total dons</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.beneficiaires}</div>
          <div className="stat-label">Bénéficiaires</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.livreurs}</div>
          <div className="stat-label">Livreurs dispo</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.stocks}</div>
          <div className="stat-label">Stocks</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Derniers dons ajoutés</span>
        </div>
        <table>
          <thead>
            <tr><th>Catégorie</th><th>Quantité</th><th>Ville</th><th>Statut</th></tr>
          </thead>
          <tbody>
            {derniersDons.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: "center", color: "var(--text-secondary)", padding: "20px" }}>Aucun don pour l'instant</td></tr>
            ) : (
              derniersDons.map(don => (
                <tr key={don.id}>
                  <td><b>{don.categorie || "—"}</b></td>
                  <td>{don.quantite || 0} {don.unite || ""}</td>
                  <td>{don.localisation || don.ville || "—"}</td>
                  <td>{badgeStatut(don.statut)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Composant Principal Dashboard
function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'ADMINISTRATEUR':
      return <AdminDashboard />;
    case 'LIVREUR':
      return <LivreurDashboard />;
    case 'DONATEUR':
      return <DonateurDashboard />;
    case 'BENEVOLE':
      return <BenevoleDashboard />;
    case 'FOURNISSEUR_STOCKAGE':
      return <FournisseurStockageDashboard />;
    case 'BENEFICIAIRE':
      return <DemandesBeneficiairePage />;
    case 'ASSOCIATION':
      return <DefaultDashboardView />;
    default:
      return <DefaultDashboardView />;
  }
}

export default Dashboard;
