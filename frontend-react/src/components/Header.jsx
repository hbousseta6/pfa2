import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../services/AuthContext';

function Header() {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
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

  const getMockNotifications = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR':
        return [
          "Nouvelle inscription en attente de validation",
          "Anomalie de péremption détectée par l'IA",
          "Rapport de stock mis à jour automatiquement"
        ];
      case 'DONATEUR':
        return [
          "Votre don a été publié avec succès",
          "Collecte planifiée pour votre don !",
          "Merci pour votre généreuse contribution"
        ];
      case 'LIVREUR':
        return [
          "Nouvelle mission disponible dans votre secteur",
          "Mission de collecte assignée à votre profil",
          "Alerte météo : Conditions favorables pour les tournées"
        ];
      case 'BENEFICIAIRE':
        return [
          "Votre demande de don a été enregistrée",
          "Nouveaux fruits et légumes disponibles en stock",
          "Votre commande est en cours de livraison"
        ];
      case 'BENEVOLE':
        return [
          "Un livreur demande de l'aide pour un chargement",
          "Nouvelle collecte programmée dans votre ville",
          "Merci pour votre engagement solidaire"
        ];
      case 'FOURNISSEUR_STOCKAGE':
        return [
          "Arrivage imminent de produits frais (dlc valide)",
          "Capacité des chambres froides réévaluée à 85%",
          "Alerte IA résolue avec succès"
        ];
      default:
        return [
          "Bienvenue sur la plateforme de solidarité GestionDons !",
          "Profil mis à jour avec succès"
        ];
    }
  };

  const notifications = getMockNotifications(user.role);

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
            <span className="notification-badge"></span>
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-title">Notifications Récentes</div>
              {notifications.map((notif, idx) => (
                <div key={idx} className="notification-item">
                  {notif}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profil utilisateur */}
        <div className="profile-block">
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
