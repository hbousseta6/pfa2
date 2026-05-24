import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import InfoCard from '../components/InfoCard';
import { Link } from 'react-router-dom';

function AdminDashboard() {
  const [comptesEnAttente, setComptesEnAttente] = useState([]);
  const [stats, setStats] = useState({
    totalDons: 0,
    totalLivreurs: 0,
    totalStocks: 0,
    enAttenteCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Récupérer les comptes en attente
      const usersAttente = await apiService.get('/administrateurs/comptes-en-attente');
      setComptesEnAttente(usersAttente || []);

      // Récupérer les listes pour calculer les stats de base
      const dons = await apiService.get('/dons');
      const livreurs = await apiService.get('/livreurs');
      const stocks = await apiService.get('/stocks');

      setStats({
        totalDons: dons ? dons.length : 0,
        totalLivreurs: livreurs ? livreurs.length : 0,
        totalStocks: stocks ? stocks.length : 0,
        enAttenteCount: usersAttente ? usersAttente.length : 0
      });
      setError('');
    } catch (err) {
      console.error('Erreur lors du chargement du dashboard admin:', err);
      setError('Impossible de charger les données du tableau de bord.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleValiderCompte = async (userId) => {
    try {
      await apiService.patch(`/administrateurs/valider-compte/${userId}`);
      // Re-charger les données
      fetchDashboardData();
    } catch (err) {
      alert('Erreur lors de la validation du compte : ' + err.message);
    }
  };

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

  return (
    <div className="page">
      <h1>Espace Administrateur</h1>
      <p className="subtitle">Vue d'ensemble du système et validation des inscriptions.</p>

      {error && (
        <div style={{ padding: '12px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Cartes statistiques */}
      <div className="stats">
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--orange)' }}>{stats.enAttenteCount}</div>
          <div className="stat-label">Comptes à valider</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.totalDons}</div>
          <div className="stat-label">Dons enregistrés</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--blue)' }}>{stats.totalLivreurs}</div>
          <div className="stat-label">Livreurs actifs</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--green)' }}>{stats.totalStocks}</div>
          <div className="stat-label">Articles en Stock</div>
        </div>
      </div>

      {/* Comptes en attente de validation */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Inscriptions en attente de validation</span>
          <button className="btn btn-white btn-sm" onClick={fetchDashboardData}>Actualiser</button>
        </div>
        
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Chargement des inscriptions...
          </div>
        ) : comptesEnAttente.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">👥</div>
            <p>Aucun compte en attente de validation pour le moment.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Rôle demandé</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {comptesEnAttente.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: '600' }}>
                      {u.prenom} {u.nom}
                    </td>
                    <td>{u.email}</td>
                    <td>{u.telephone || 'Non renseigné'}</td>
                    <td>
                      <span className={`badge ${getRoleBadge(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn btn-green btn-sm" 
                        onClick={() => handleValiderCompte(u.id)}
                      >
                        Valider l'inscription
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Raccourcis de Gestion */}
      <div style={{ marginTop: '30px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
          Raccourcis de Gestion
        </h2>
        <div className="cards-grid">
          <Link to="/utilisateurs" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>👥</div>
            <div className="item-card-name">Gestion Utilisateurs</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Lister, modifier, valider, suspendre ou supprimer les utilisateurs du système.
            </div>
          </Link>
          <Link to="/demandes-admin" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>📝</div>
            <div className="item-card-name">Demandes Bénéficiaires</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Consulter, valider ou refuser les demandes de dons exprimées par les bénéficiaires.
            </div>
          </Link>
          <Link to="/dons" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>🎁</div>
            <div className="item-card-name">Gérer les Dons</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Valider, modifier et suivre l'ensemble des dons physiques reçus.
            </div>
          </Link>
          <Link to="/stocks" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>📦</div>
            <div className="item-card-name">Inventaire des Stocks</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Consulter les stocks dans les différents centres de stockage.
            </div>
          </Link>
          <Link to="/livreurs" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>🚚</div>
            <div className="item-card-name">Suivi des Livreurs</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Voir la liste des livreurs, leur note moyenne et disponibilité.
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
