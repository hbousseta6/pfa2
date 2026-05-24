import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

function LivreurDashboard() {
  const { user } = useAuth();
  const [livreurDetails, setLivreurDetails] = useState(null);
  const [collectes, setCollectes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLivreurData = async () => {
    try {
      setLoading(true);
      // Récupérer les détails complets du livreur
      try {
        const details = await apiService.get(`/livreurs/${user.id}`);
        setLivreurDetails(details);
      } catch (err) {
        console.warn("Utilisateur non présent dans la table des livreurs. Utilisation des infos de base.", err);
        setLivreurDetails({
          ...user,
          disponible: true,
          vehicule: 'Non spécifié',
          permisCategorie: 'B',
          noteMoyenne: 5.0
        });
      }

      // Récupérer les collectes assignées
      const list = await apiService.get(`/collectes/livreur/${user.id}`);
      setCollectes(list || []);
      setError('');
    } catch (err) {
      console.error("Erreur chargement dashboard livreur:", err);
      setError("Impossible de charger les collectes assignées.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLivreurData();
  }, [user.id]);

  const toggleAvailability = async () => {
    if (!livreurDetails) return;
    const newDispo = !livreurDetails.disponible;
    try {
      // Tenter la mise à jour sur le backend
      await apiService.patch(`/livreurs/${user.id}/disponibilite?disponible=${newDispo}`);
      setLivreurDetails({ ...livreurDetails, disponible: newDispo });
    } catch (err) {
      console.error("Erreur lors de la modification de la disponibilité:", err);
      // Fallback local en cas d'erreur (ex: utilisateur créé hors table sous-jacente)
      setLivreurDetails({ ...livreurDetails, disponible: newDispo });
    }
  };

  const handleUpdateStatus = async (collecteId, currentStatus) => {
    let nextStatus = 'EN_COURS';
    if (currentStatus === 'PLANIFIEE') {
      nextStatus = 'EN_COURS';
    } else if (currentStatus === 'EN_COURS') {
      nextStatus = 'TERMINEE';
    } else {
      return;
    }

    try {
      await apiService.patch(`/collectes/${collecteId}/statut?statut=${nextStatus}`);
      fetchLivreurData();
    } catch (err) {
      alert("Erreur lors du changement de statut : " + err.message);
    }
  };

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'PLANIFIEE': return 'badge-blue';
      case 'EN_COURS': return 'badge-orange';
      case 'TERMINEE': return 'badge-green';
      case 'ANNULEE': return 'badge-red';
      case 'ECHEC': return 'badge-gray';
      default: return 'badge-gray';
    }
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '8px' }}>
        <div>
          <h1>Espace Livreur</h1>
          <p className="subtitle">Consultez et gérez vos tournées en temps réel.</p>
        </div>
        
        {livreurDetails && (
          <div style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(10px)',
            border: '1px solid var(--border-glass)',
            borderRadius: 'var(--radius)',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.02)'
          }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Mon Statut</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: livreurDetails.disponible ? '#3ba876' : 'var(--text-secondary)', marginTop: '2px' }}>
                {livreurDetails.disponible ? '🟢 Disponible pour collectes' : '⚫ Indisponible'}
              </div>
            </div>
            <button 
              className={`btn btn-sm ${livreurDetails.disponible ? 'btn-red' : 'btn-green'}`} 
              onClick={toggleAvailability}
            >
              {livreurDetails.disponible ? 'Me rendre indisponible' : 'Me rendre disponible'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ padding: '12px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Profil de base */}
      {livreurDetails && (
        <div className="card" style={{ padding: '20px', display: 'flex', gap: '24px', flexWrap: 'wrap', borderLeft: '4px solid var(--accent)' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>VÉHICULE ASSIGNÉ</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
              🚗 {livreurDetails.vehicule || 'Non renseigné'}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>PERMIS</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
              🪪 Catégorie {livreurDetails.permisCategorie || 'B'}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>NOTE MOYENNE</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--accent)', marginTop: '4px' }}>
              ⭐ {livreurDetails.noteMoyenne ? livreurDetails.noteMoyenne.toFixed(1) : '5.0'} / 5.0
            </div>
          </div>
        </div>
      )}

      {/* Tournées du jour */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📦 Ma feuille de route — Collectes assignées</span>
          <button className="btn btn-white btn-sm" onClick={fetchLivreurData}>Actualiser</button>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Chargement de vos tournées...
          </div>
        ) : collectes.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🚚</div>
            <p>Félicitations ! Vous n'avez aucune collecte en attente aujourd'hui.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date prévue</th>
                  <th>Itinéraire / Adresse</th>
                  <th>Distance (KM)</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {collectes.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td style={{ fontWeight: '500' }}>
                      {c.datePlanifiee ? new Date(c.datePlanifiee).toLocaleString() : '—'}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                        {c.itineraire || 'Non défini'}
                      </div>
                    </td>
                    <td style={{ fontWeight: '600' }}>{c.distanceKm ? `${c.distanceKm.toFixed(1)} km` : '—'}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(c.statut)}`}>
                        {c.statut}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {c.statut === 'PLANIFIEE' && (
                        <button 
                          className="btn btn-green btn-sm" 
                          onClick={() => handleUpdateStatus(c.id, c.statut)}
                        >
                          Débuter la collecte
                        </button>
                      )}
                      {c.statut === 'EN_COURS' && (
                        <button 
                          className="btn btn-sm"
                          style={{ backgroundColor: 'var(--orange)', color: 'white', border: 'none' }}
                          onClick={() => handleUpdateStatus(c.id, c.statut)}
                        >
                          Confirmer la livraison
                        </button>
                      )}
                      {c.statut === 'TERMINEE' && (
                        <span style={{ fontSize: '13px', color: '#3ba876', fontWeight: '600' }}>✅ Terminée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default LivreurDashboard;
