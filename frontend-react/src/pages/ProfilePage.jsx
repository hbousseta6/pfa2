import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

function ProfilePage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && user.id) {
      chargerNotifications();
    }
  }, [user]);

  const chargerNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiService.get(`/notifications/utilisateur/${user.id}`);
      if (res) {
        setNotifications(res);
      }
    } catch (err) {
      console.error("Erreur de chargement des notifications:", err);
      setErrorMsg("Impossible de charger les notifications.");
    } finally {
      setLoading(false);
    }
  };

  const marquerLue = async (id) => {
    try {
      await apiService.patch(`/notifications/${id}/marquer-lue`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, estLue: true } : n));
      setSuccessMsg("Notification marquee comme lue.");
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error("Erreur:", err);
      setErrorMsg("Impossible de mettre a jour la notification.");
    }
  };

  const marquerToutesLues = async () => {
    try {
      await apiService.patch(`/notifications/utilisateur/${user.id}/marquer-toutes-lues`);
      setNotifications(prev => prev.map(n => ({ ...n, estLue: true })));
      setSuccessMsg("Toutes les notifications ont ete marquees comme lues.");
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error("Erreur:", err);
      setErrorMsg("Impossible de mettre a jour les notifications.");
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR': return 'Administrateur';
      case 'DONATEUR': return 'Donateur';
      case 'LIVREUR': return 'Livreur';
      case 'BENEFICIAIRE': return 'Beneficiaire';
      case 'BENEVOLE': return 'Benevole';
      case 'ASSOCIATION': return 'Association';
      case 'FOURNISSEUR_STOCKAGE': return 'Fournisseur de Stockage';
      default: return role;
    }
  };

  if (!user) return <div className="page"><p>Utilisateur non connecte</p></div>;

  return (
    <div className="page" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>Mon Profil</h1>
      <p className="subtitle">Gerez vos informations de compte et vos notifications</p>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

      <div className="card" style={{ marginBottom: '30px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: 'var(--primary-color)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 'bold',
            boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
          }}>
            {((user.prenom ? user.prenom[0] : '') + (user.nom ? user.nom[0] : '')).toUpperCase() || 'GD'}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '22px', color: 'var(--text-primary)' }}>{user.prenom} {user.nom}</h2>
            <span className="badge badge-green" style={{ marginTop: '5px', display: 'inline-block' }}>{getRoleLabel(user.role)}</span>
          </div>
        </div>

        <div className="profile-details-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '15px',
          paddingTop: '15px',
          borderTop: '1px solid rgba(0,0,0,0.05)'
        }}>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block' }}>Email</span>
            <span style={{ fontSize: '15px', fontWeight: '500' }}>{user.email}</span>
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block' }}>Telephone</span>
            <span style={{ fontSize: '15px', fontWeight: '500' }}>{user.telephone || 'Non renseigne'}</span>
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block' }}>Ville d'activite</span>
            <span style={{ fontSize: '15px', fontWeight: '500' }}>{user.ville || 'Toutes les villes'}</span>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>Notifications</h2>
          {notifications.some(n => !n.estLue) && (
            <button 
              onClick={marquerToutesLues} 
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Tout marquer comme lu
            </button>
          )}
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>Chargement des notifications...</p>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
            Aucune notification pour le moment.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className="notification-item-card" 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  borderRadius: '8px',
                  background: notif.estLue ? 'rgba(0,0,0,0.02)' : 'rgba(46, 125, 50, 0.05)',
                  border: notif.estLue ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(46, 125, 50, 0.15)',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ flex: 1, paddingRight: '15px' }}>
                  <p style={{ 
                    margin: '0 0 5px 0', 
                    fontSize: '14px', 
                    color: 'var(--text-primary)',
                    fontWeight: notif.estLue ? '400' : '600'
                  }}>
                    {notif.message}
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {new Date(notif.dateCreation).toLocaleString('fr-FR')}
                  </span>
                </div>
                {!notif.estLue && (
                  <button 
                    onClick={() => marquerLue(notif.id)} 
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                  >
                    Marquer lue
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
