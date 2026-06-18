import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import InfoCard from '../components/InfoCard';
import { Link } from 'react-router-dom';

function AdminDashboard() {
  const [comptesEnAttente, setComptesEnAttente] = useState([]);
  const [alertesIA, setAlertesIA] = useState([]);
  const [stockReport, setStockReport] = useState(null);
  const [stats, setStats] = useState({
    totalDons: 0,
    totalLivreurs: 0,
    totalStocks: 0,
    enAttenteCount: 0,
    alertesCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Récupérer les comptes en attente
      const usersAttente = await apiService.get('/administrateurs/comptes-en-attente');
      setComptesEnAttente(usersAttente || []);

      // Récupérer les alertes IA
      const alertes = await apiService.get('/alertes-ia/non-traitees');
      setAlertesIA(alertes || []);

      // Récupérer le rapport de stock IA
      const report = await apiService.get('/mcp/stock-report');
      setStockReport(report);

      // Récupérer les listes pour calculer les stats de base
      const dons = await apiService.get('/dons');
      const livreurs = await apiService.get('/livreurs');
      const stocks = await apiService.get('/stocks');

      setStats({
        totalDons: dons ? dons.length : 0,
        totalLivreurs: livreurs ? livreurs.length : 0,
        totalStocks: stocks ? stocks.length : 0,
        enAttenteCount: usersAttente ? usersAttente.length : 0,
        alertesCount: alertes ? alertes.length : 0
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

    // Connexion WebSocket native (temps réel)
    const ws = new WebSocket("ws://localhost:8081/ws");
    ws.onmessage = (event) => {
      console.log("Admin Dashboard WebSocket update:", event.data);
      fetchDashboardData();
    };
    ws.onerror = (err) => console.error("Admin WebSocket error:", err);

    return () => ws.close();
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

  const handleDecisionDon = async (donId, accepter, raison) => {
    try {
      setLoading(true);
      await apiService.post(`/mcp/validate-donation/${donId}?accepter=${accepter}&raison=${encodeURIComponent(raison)}`);
      // Analyser ou mettre à jour les états
      alert(accepter ? "Le don a été validé avec succès." : "Le don a été rejeté.");
      fetchDashboardData();
    } catch (err) {
      alert("Erreur lors de la décision : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignNearestDriver = async (donId) => {
    try {
      setLoading(true);
      const res = await apiService.post(`/mcp/assign-driver/${donId}`);
      alert(`Livreur ${res.livreurNom} assigné d'office ! Distance: ${res.distanceKm} km, Temps: ${res.tempsEstimeMinutes} min.`);
      fetchDashboardData();
    } catch (err) {
      alert("Erreur d'assignation IA : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTraiterAlerte = async (alerteId) => {
    try {
      await apiService.patch(`/alertes-ia/${alerteId}/traiter`);
      fetchDashboardData();
    } catch (err) {
      alert("Erreur traitement de l'alerte : " + err.message);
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
          <div className="stat-num" style={{ color: 'var(--red)' }}>{stats.alertesCount}</div>
          <div className="stat-label">Alertes IA Actives</div>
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

      {/* Alertes d'Anomalie IA */}
      <div className="card" style={{ borderLeft: '4px solid var(--red)' }}>
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px' }}>🤖</span>
          <span className="card-title" style={{ flex: 1 }}>Détections d'Anomalies et Alertes IA</span>
          <span className="badge badge-red">{stats.alertesCount} alerte(s) active(s)</span>
        </div>
        <div style={{ padding: '20px' }}>
          {alertesIA.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '10px' }}>
              Aucune anomalie critique détectée par l'IA dans les dons ou stocks.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {alertesIA.map(a => (
                <div key={a.id} style={{
                  padding: '14px',
                  background: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span className="badge badge-red" style={{ fontSize: '10px' }}>Risque: {Math.round((a.scoreAnomalie || 0.5) * 100)}%</span>
                      <strong style={{ fontSize: '14px' }}>Don #{a.don?.id} - {a.don?.titre || "Sans titre"}</strong>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0' }}>
                      {a.message}
                    </p>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      💡 <i>{a.recommandation}</i>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {a.don?.statut === 'PUBLIE' && (
                      <>
                        <button
                          className="btn btn-green btn-sm"
                          onClick={() => handleDecisionDon(a.don.id, true, "Validé via Alerte IA")}
                        >
                          Accepter
                        </button>
                        <button
                          className="btn btn-red btn-sm"
                          style={{ color: 'white', background: 'var(--red)' }}
                          onClick={() => handleDecisionDon(a.don.id, false, "Refusé via Alerte IA")}
                        >
                          Refuser
                        </button>
                      </>
                    )}
                    {a.don?.statut === 'VALIDE' && (
                      <button
                        className="btn btn-white btn-sm"
                        style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}
                        onClick={() => handleAssignNearestDriver(a.don.id)}
                      >
                        🚚 Assigner Livreur
                      </button>
                    )}
                    <button
                      className="btn btn-white btn-sm"
                      onClick={() => handleTraiterAlerte(a.id)}
                    >
                      Ignorer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Priorisation FIFO du Stock */}
      {stockReport && stockReport.prioritesDistributionFIFO && stockReport.prioritesDistributionFIFO.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">📦 Recommandations IA : Priorisation de Distribution (FIFO)</span>
            <span className="badge badge-green">Optimisé</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Nom du Produit</th>
                  <th>Catégorie</th>
                  <th>Date d'Expiration</th>
                  <th>Jours restants</th>
                  <th>Quantité restante</th>
                  <th style={{ textAlign: 'right' }}>Priorité d'action</th>
                </tr>
              </thead>
              <tbody>
                {stockReport.prioritesDistributionFIFO.map((item, idx) => {
                  const jours = item.joursRestants ?? null;
                  const expired = jours !== null && jours < 0;
                  const critique = jours !== null && jours >= 0 && jours <= 2;
                  const urgent = jours !== null && jours > 2 && jours <= 5;
                  return (
                    <tr key={idx} style={expired ? { background: 'rgba(220,38,38,0.08)' } : critique ? { background: 'rgba(239,68,68,0.05)' } : {}}>
                      <td style={{ fontWeight: '600' }}>
                        {expired && <span style={{ marginRight: '6px' }}>⛔</span>}
                        {critique && !expired && <span style={{ marginRight: '6px' }}>🔴</span>}
                        {urgent && <span style={{ marginRight: '6px' }}>⚠️</span>}
                        {item.titre}
                      </td>
                      <td>{item.categorie}</td>
                      <td style={{ color: expired ? '#ef4444' : critique ? '#f97316' : urgent ? '#f59e0b' : 'inherit', fontWeight: (expired || critique || urgent) ? '700' : '400' }}>
                        {item.expiration}
                      </td>
                      <td>
                        {jours !== null ? (
                          <span className={`badge ${expired ? 'badge-red' : critique ? 'badge-red' : urgent ? 'badge-orange' : 'badge-blue'}`}>
                            {expired ? `Expiré (${Math.abs(jours)}j)` : jours === 0 ? "Aujourd'hui !" : `${jours} jour(s)`}
                          </span>
                        ) : '—'}
                      </td>
                      <td>{item.quantite} {item.unite || 'unités'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`badge ${expired ? 'badge-red' : critique ? 'badge-red' : urgent ? 'badge-orange' : 'badge-blue'}`}>
                          {expired ? '⛔ Expiré – À retirer' : critique ? '🔴 Critique – Urgence maximale' : urgent ? '⚠️ Urgent – À distribuer' : 'Normale'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stocks expirant dans 5 jours */}
      {stockReport && stockReport.stocksExpirantBientot && stockReport.stocksExpirantBientot.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid var(--orange)' }}>
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🕐</span>
            <span className="card-title" style={{ flex: 1 }}>Alerte IA : Stocks expirant dans les 5 prochains jours</span>
            <span className="badge badge-orange">{stockReport.nbStocksEnAlerteExpiration} alerte(s)</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Catégorie</th>
                  <th>Quantité</th>
                  <th>Date d'Expiration</th>
                  <th>Jours restants</th>
                  <th style={{ textAlign: 'right' }}>Niveau d'urgence</th>
                </tr>
              </thead>
              <tbody>
                {stockReport.stocksExpirantBientot.map((s, idx) => (
                  <tr key={idx} style={s.joursRestants <= 0 ? { background: 'rgba(220,38,38,0.08)' } : s.joursRestants <= 2 ? { background: 'rgba(239,68,68,0.05)' } : {}}>
                    <td style={{ fontWeight: '600' }}>{s.categorie}</td>
                    <td>{s.quantite} unités</td>
                    <td style={{ color: s.joursRestants <= 2 ? '#ef4444' : '#f59e0b', fontWeight: '700' }}>
                      {s.dateExpiration}
                    </td>
                    <td>
                      <span className={`badge ${s.joursRestants <= 0 ? 'badge-red' : s.joursRestants <= 2 ? 'badge-red' : 'badge-orange'}`}>
                        {s.joursRestants <= 0 ? `Expiré depuis ${Math.abs(s.joursRestants)}j` : s.joursRestants === 0 ? "Aujourd'hui !" : `${s.joursRestants} jour(s)`}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`badge ${s.niveauUrgence === 'EXPIRÉ' ? 'badge-red' : s.niveauUrgence === 'CRITIQUE' ? 'badge-red' : 'badge-orange'}`}>
                        {s.niveauUrgence === 'EXPIRÉ' ? '⛔ EXPIRÉ' : s.niveauUrgence === 'CRITIQUE' ? '🔴 CRITIQUE' : '⚠️ URGENT'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
          <Link to="/benevoles" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>🧡</div>
            <div className="item-card-name">Gestion des Bénévoles</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Gérer la liste des bénévoles, leurs compétences et disponibilités.
            </div>
          </Link>
          <Link to="/donateurs" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>🎁</div>
            <div className="item-card-name">Gestion des Donateurs</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Consulter, modifier et gérer la liste des donateurs.
            </div>
          </Link>
          <Link to="/fournisseurs-stockage" style={{ textDecoration: 'none' }} className="item-card">
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>🏢</div>
            <div className="item-card-name">Partenaires Stockage</div>
            <div className="item-card-info" style={{ margin: '8px 0 0' }}>
              Gérer les centres de stockage et les capacités des entrepôts.
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
