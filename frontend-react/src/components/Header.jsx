import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../services/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';

function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user && user.id) {
      chargerNotifications();
      const interval = setInterval(chargerNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const chargerNotifications = async () => {
    try {
      const allNotifs = await apiService.get(`/notifications/utilisateur/${user.id}`);
      if (allNotifs) {
        setNotifications(allNotifs.slice(0, 5));
      }
      const count = await apiService.get(`/notifications/utilisateur/${user.id}/count-non-lues`);
      if (count !== undefined) {
        setUnreadCount(count);
      }
    } catch (err) {
      console.error("Erreur chargement notifications:", err);
    }
  };

  if (!user) return null;

  const getInitials = () => {
    const p = user.prenom ? user.prenom[0] : '';
    const n = user.nom ? user.nom[0] : '';
    return (p + n).toUpperCase() || 'GD';
  };

  const getRoleLabel = (role) => {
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
    <header className="top-header">
      <div className="header-welcome">
        Bonjour, {user.prenom || 'Utilisateur'} !
      </div>

      <div className="header-right">
        {/* Notifications */}
        <div className="notification-container" ref={dropdownRef}>
          <button 
            className="notification-bell" 
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" style={{ display: 'block' }} xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            {unreadCount > 0 && (
              <span className="notification-badge" style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--red-color, #ef4444)',
                color: '#fff',
                borderRadius: '50%',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 'bold',
                minWidth: '16px',
                textAlign: 'center'
              }}>{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown" style={{ width: '320px' }}>
              <div className="notification-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Notifications Récentes</span>
                <Link to="/profil" onClick={() => setShowNotifications(false)} style={{ fontSize: '11px', color: 'var(--primary-color)', textDecoration: 'none' }}>
                  Voir tout
                </Link>
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '15px', color: 'var(--text-secondary)', textAlign: 'center', fontSize: '12px' }}>
                  Aucune notification
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="notification-item" style={{ 
                    padding: '10px 15px', 
                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                    background: notif.estLue ? 'transparent' : 'rgba(46, 125, 50, 0.04)',
                    fontSize: '13px'
                  }}>
                    <div style={{ color: 'var(--text-primary)', fontWeight: notif.estLue ? '400' : '600', marginBottom: '2px' }}>
                      {notif.message}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                      {new Date(notif.dateCreation).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Profil utilisateur */}
        <div className="profile-block" onClick={() => navigate('/profil')} style={{ cursor: 'pointer' }}>
          <div className="profile-avatar">
            {getInitials()}
          </div>
          <div className="profile-info">
            <span className="profile-name">{user.prenom} {user.nom}</span>
            <span className="profile-role-badge">{getRoleLabel(user.role)}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
