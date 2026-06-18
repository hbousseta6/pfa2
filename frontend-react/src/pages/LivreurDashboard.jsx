import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Mock geolocator helper
const getCoordinates = (addr) => {
  if (!addr) return [34.020882, -6.84165];
  const s = addr.toLowerCase();
  if (s.includes('agdal')) return [34.0061, -6.8474];
  if (s.includes('insea') || s.includes('irfane')) return [33.9822, -6.8617];
  if (s.includes('riad') || s.includes('hay riad')) return [33.9689, -6.8797];
  if (s.includes('ocean') || s.includes("l'ocean") || s.includes('océan')) return [34.0264, -6.8524];
  if (s.includes('temara') || s.includes('témara')) return [33.9267, -6.9122];
  if (s.includes('sale') || s.includes('salé')) return [34.0433, -6.8166];
  if (s.includes('entrepôt') || s.includes('entrepot')) return [34.0133, -6.8366];
  if (s.includes('casablanca')) return [33.5731, -7.5898];
  return [34.020882, -6.84165];
};

const isMissionInCity = (m, city) => {
  if (!city) return true;
  const c = city.toLowerCase().trim();
  const lieu = (m.lieu || '').toLowerCase();
  const depart = (m.adresseDepart || '').toLowerCase();
  const arrivee = (m.adresseArrivee || '').toLowerCase();

  if (c === 'rabat') {
    const rabatKeywords = ['rabat', 'takdoum', 'agdal', 'riad', 'ocean', 'temara', 'sale', 'salé',
      'témara', 'hay riad', 'irfane', 'insea', 'youssoufia', 'hassan', 'akkari', 'les orangers',
      'entrepôt', 'entrepot', 'aviation', 'guich'];
    return rabatKeywords.some(kw => lieu.includes(kw) || depart.includes(kw) || arrivee.includes(kw));
  }
  if (c === 'casablanca' || c === 'casa') {
    const casaKeywords = ['casablanca', 'casa', 'maarif', 'ain diab', 'gauthier', 'belvedere',
      'roches noires', 'hay mohammadi', 'californie', 'oasis', 'bourgogne'];
    return casaKeywords.some(kw => lieu.includes(kw) || depart.includes(kw) || arrivee.includes(kw));
  }
  return lieu.includes(c) || depart.includes(c) || arrivee.includes(c);
};

// ─────────────────────────────────────────────────────────
//  Sub-component: badge statut
// ─────────────────────────────────────────────────────────
const BadgeStatut = ({ statut }) => {
  const map = {
    DISPONIBLE: ['badge-green', 'Disponible'],
    OUVERTE: ['badge-green', 'Ouverte'],
    ASSIGNEE: ['badge-blue', 'Acceptée'],
    PLANIFIEE: ['badge-blue', 'Planifiée'],
    EN_COURS: ['badge-orange', 'En Cours'],
    TERMINEE: ['badge-gray', 'Terminée'],
    ANNULEE: ['badge-red', 'Annulée'],
  };
  const [cls, label] = map[statut] || ['badge-gray', statut];
  return <span className={`badge ${cls}`}>{label}</span>;
};

// ─────────────────────────────────────────────────────────
//  Sub-component: Mission Card (shared between both pages)
// ─────────────────────────────────────────────────────────
function MissionCard({ m, isAvailable, onAccepter, onDemarrer, onTerminer, onRefuser, onIncident, onDemanderAide }) {
  const startCoords = getCoordinates(m.adresseDepart);
  const endCoords = getCoordinates(m.adresseArrivee);
  const isCollecte = m.type === 'COLLECTE';
  const accentColor = isCollecte ? '#f59e0b' : '#3b82f6';

  return (
    <div style={{
      padding: '20px',
      borderRadius: '14px',
      border: '1px solid var(--border-glass)',
      background: 'var(--bg-primary)',
      borderLeft: `4px solid ${
        m.statut === 'TERMINEE' ? '#22c55e' :
        m.statut === 'EN_COURS' ? '#f59e0b' :
        m.statut === 'DISPONIBLE' || m.statut === 'OUVERTE' ? '#10b981' : accentColor
      }`,
      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className={`badge ${isCollecte ? 'badge-orange' : 'badge-blue'}`}>
              {isCollecte ? '🚛 COLLECTE' : '📦 LIVRAISON'}
            </span>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>#{m.id}</span>
          </div>
          <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)' }}>
            {m.description || 'Mission sans description'}
          </h4>
        </div>
        <BadgeStatut statut={m.statut} />
      </div>

      {/* Adresses */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
        <div>
          <div>🛫 <b>Départ :</b> {m.adresseDepart || '—'}</div>
          {isCollecte && m.don?.donateur && (
            <div style={{ marginTop: '4px' }}>🙋 <b>Donateur :</b> {m.don.donateur.nom} {m.don.donateur.prenom}</div>
          )}
          {isCollecte && m.don && (
            <div style={{ marginTop: '4px' }}>🏷️ <b>Don :</b> {m.don.titre || `Don #${m.don.id}`}</div>
          )}
        </div>
        <div>
          <div>🛬 <b>Arrivée :</b> {m.adresseArrivee || '—'}</div>
          {!isCollecte && m.demandeDon?.beneficiaire && (
            <div style={{ marginTop: '4px' }}>🏁 <b>Bénéficiaire :</b> {m.demandeDon.beneficiaire.nom} {m.demandeDon.beneficiaire.prenom}</div>
          )}
          {!isCollecte && m.demandeDon && (
            <div style={{ marginTop: '4px' }}>📋 <b>Demande :</b> {m.demandeDon.titre || `Demande #${m.demandeDon.id}`}</div>
          )}
        </div>
      </div>

      {/* Détails don/produit */}
      <div style={{
        padding: '10px 14px',
        background: isCollecte ? 'rgba(245, 158, 11, 0.06)' : 'rgba(59, 130, 246, 0.06)',
        border: `1px solid ${isCollecte ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.15)'}`,
        borderRadius: '8px',
        fontSize: '13px',
        color: isCollecte ? '#b45309' : '#1d4ed8'
      }}>
        📦 <b>Quantité &amp; Catégorie :</b>{' '}
        {m.don ? `${m.don.quantite} ${m.don.unite || ''}` : m.demandeDon ? `${m.demandeDon.quantite} ${m.demandeDon.unite || ''}` : '—'}
        {' '}({m.don?.categorie || m.demandeDon?.categorie || 'Alimentaire'})
        {m.distanceKm && (
          <span style={{ marginLeft: '12px' }}>🛣️ <b>{m.distanceKm.toFixed(1)} km</b></span>
        )}
      </div>

      {/* Incident */}
      {m.incidentNotes && (
        <div style={{
          padding: '10px 14px',
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#b91c1c',
          fontWeight: '700'
        }}>
          ⚠️ <b>Incident :</b> {m.incidentNotes}
        </div>
      )}

      {/* Carte */}
      {m.statut !== 'TERMINEE' && startCoords && endCoords && (
        <div style={{ height: '220px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-glass)', position: 'relative', zIndex: 1 }}>
          <MapContainer center={startCoords} zoom={13} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={startCoords}><Popup>🛫 Départ : {m.adresseDepart}</Popup></Marker>
            <Marker position={endCoords}><Popup>🛬 Arrivée : {m.adresseArrivee}</Popup></Marker>
            <Polyline positions={[startCoords, endCoords]} color={accentColor} dashArray="5,10" />
          </MapContainer>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {isAvailable ? (
          <button className="btn btn-blue btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => onAccepter(m.id)}>
            🤝 Accepter la mission
          </button>
        ) : (
          <>
            {m.statut !== 'TERMINEE' && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(m.adresseDepart)}&destination=${encodeURIComponent(m.adresseArrivee)}`}
                target="_blank" rel="noopener noreferrer"
                className="btn btn-white btn-sm"
                style={{ textDecoration: 'none', color: 'var(--text-primary)' }}
              >
                🗺️ Google Maps
              </a>
            )}
            {m.statut === 'ASSIGNEE' && (
              <>
                <button className="btn btn-green btn-sm" onClick={() => onDemarrer(m.id)}>🚚 Commencer</button>
                {isCollecte && (
                  <button className="btn btn-white btn-sm" style={{ color: '#f59e0b', borderColor: '#f59e0b' }} onClick={() => onDemanderAide(m.don?.id)}>
                    🙋 Aide Bénévoles
                  </button>
                )}
                <button className="btn btn-red btn-sm" onClick={() => onRefuser(m.id)}>❌ Décliner</button>
              </>
            )}
            {m.statut === 'EN_COURS' && (
              <>
                <button className="btn btn-blue btn-sm" onClick={() => onTerminer(m.id)}>🏁 Terminer</button>
                <button className="btn btn-white btn-sm" style={{ color: '#d97706', borderColor: '#f59e0b' }} onClick={() => onIncident(m.id)}>⚠️ Signaler</button>
                {isCollecte && (
                  <button className="btn btn-white btn-sm" style={{ color: '#f59e0b', borderColor: '#f59e0b' }} onClick={() => onDemanderAide(m.don?.id)}>
                    🙋 Aide Bénévoles
                  </button>
                )}
                <button className="btn btn-red btn-sm" onClick={() => onRefuser(m.id)}>❌ Libérer</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  Sub-component: Available + My missions panel
// ─────────────────────────────────────────────────────────
function MissionsPanel({ type, missions, userId, city, onAccepter, onDemarrer, onTerminer, onRefuser, onIncident, onDemanderAide }) {
  const [subTab, setSubTab] = useState('DISPONIBLES');
  const labelType = type === 'COLLECTE' ? 'collecte' : 'livraison';
  const typeMissions = missions.filter(m => m.type === type);

  const disponibles = typeMissions.filter(m =>
    (m.statut === 'DISPONIBLE' || m.statut === 'OUVERTE') &&
    !m.livreur &&
    isMissionInCity(m, city)
  );
  const mesMissions = typeMissions.filter(m => m.livreur?.id === userId);
  const aVenir = mesMissions.filter(m => m.statut === 'ASSIGNEE' || m.statut === 'PLANIFIEE');
  const enCours = mesMissions.filter(m => m.statut === 'EN_COURS');
  const terminees = mesMissions.filter(m => m.statut === 'TERMINEE');

  const tabs = [
    { key: 'DISPONIBLES', label: `🔍 Disponibles`, count: disponibles.length },
    { key: 'AVENIR', label: `📅 À Venir`, count: aVenir.length },
    { key: 'EN_COURS', label: `⚡ En Cours`, count: enCours.length },
    { key: 'TERMINEE', label: `✅ Terminées`, count: terminees.length },
  ];

  const currentList =
    subTab === 'DISPONIBLES' ? disponibles :
    subTab === 'AVENIR' ? aVenir :
    subTab === 'EN_COURS' ? enCours : terminees;

  const isAvailableTab = subTab === 'DISPONIBLES';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Stats mini */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Disponibles', value: disponibles.length, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
          { label: 'À Venir', value: aVenir.length, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
          { label: 'En Cours', value: enCours.length, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
          { label: 'Terminées', value: terminees.length, color: '#6b7280', bg: 'rgba(107,114,128,0.08)' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}22`, borderRadius: '10px', padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tab navigation */}
      <div style={{ display: 'flex', background: 'var(--bg-secondary)', borderRadius: '10px', padding: '4px', gap: '4px' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setSubTab(t.key)}
            style={{
              flex: 1,
              padding: '10px 8px',
              border: 'none',
              borderRadius: '8px',
              background: subTab === t.key ? 'var(--bg-primary)' : 'transparent',
              fontWeight: subTab === t.key ? '700' : '500',
              color: subTab === t.key ? 'var(--text-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '13px',
              boxShadow: subTab === t.key ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            {t.label} <span style={{ opacity: 0.6 }}>({t.count})</span>
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {currentList.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 30px',
            color: 'var(--text-muted)',
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px dashed var(--border-glass)'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>
              {isAvailableTab ? '🔍' : subTab === 'AVENIR' ? '📅' : subTab === 'EN_COURS' ? '⚡' : '✅'}
            </div>
            <div style={{ fontSize: '15px', fontWeight: '600' }}>
              Aucune mission de {labelType} dans cette catégorie
            </div>
            <div style={{ fontSize: '13px', marginTop: '6px' }}>
              {isAvailableTab ? `Aucune ${labelType} disponible dans votre secteur pour l'instant.` : 'Vos missions apparaîtront ici.'}
            </div>
          </div>
        ) : (
          currentList.map(m => (
            <MissionCard
              key={m.id}
              m={m}
              isAvailable={isAvailableTab}
              onAccepter={onAccepter}
              onDemarrer={onDemarrer}
              onTerminer={onTerminer}
              onRefuser={onRefuser}
              onIncident={onIncident}
              onDemanderAide={onDemanderAide}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  Main Dashboard
// ─────────────────────────────────────────────────────────
function LivreurDashboard() {
  const { user } = useAuth();
  const [livreurDetails, setLivreurDetails] = useState(null);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [villeFiltre, setVilleFiltre] = useState(user.ville || 'Rabat');
  const [updatingCity, setUpdatingCity] = useState(false);
  const [successCityMsg, setSuccessCityMsg] = useState('');

  // Page navigation: synchronisée avec l'URL ('DASHBOARD' | 'LIVRAISONS' | 'COLLECTES')
  const location = useLocation();
  const navigate = useNavigate();

  const getActivePageFromPath = (pathname) => {
    if (pathname === '/livraisons') return 'LIVRAISONS';
    if (pathname === '/collectes') return 'COLLECTES';
    return 'DASHBOARD';
  };

  const activePage = getActivePageFromPath(location.pathname);

  const setActivePage = (pageKey) => {
    if (pageKey === 'LIVRAISONS') navigate('/livraisons');
    else if (pageKey === 'COLLECTES') navigate('/collectes');
    else navigate('/');
  };

  // Incident modal
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incidentMissionId, setIncidentMissionId] = useState(null);
  const [incidentNotesText, setIncidentNotesText] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      try {
        const details = await apiService.get(`/livreurs/${user.id}`);
        setLivreurDetails(details);
        if (details.ville && !updatingCity) {
          setVilleFiltre(details.ville);
        }
      } catch (err) {
        setLivreurDetails({
          ...user,
          disponible: true,
          vehicule: 'Véhicule standard',
          permisCategorie: 'B',
          noteMoyenne: 5.0,
          ville: user.ville || 'Rabat'
        });
      }

      const allMissions = await apiService.get('/missions');
      setMissions(allMissions || []);

    } catch (err) {
      console.error('Erreur chargement dashboard livreur:', err);
      setError('Impossible de charger les missions. Vérifiez la connexion backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const ws = new WebSocket('ws://localhost:8081/ws');
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (['MISSION_UPDATE', 'DON_UPDATE', 'STOCK_UPDATE', 'COLLECTE_UPDATE', 'DEMANDE_UPDATE'].includes(payload.event)) {
          fetchData();
        }
      } catch (e) {
        if (['MISSION_UPDATE', 'DON_UPDATE', 'STOCK_UPDATE', 'COLLECTE_UPDATE'].includes(event.data)) {
          fetchData();
        }
      }
    };
    ws.onerror = (err) => console.error('Erreur WebSocket:', err);
    return () => ws.close();
  }, [user.id]);

  const handleSaveCity = async () => {
    setUpdatingCity(true);
    try {
      const updatedDetails = { ...livreurDetails, ville: villeFiltre };
      await apiService.put(`/livreurs/${user.id}`, updatedDetails);
      setSuccessCityMsg('Secteur enregistré !');
    } catch {
      setSuccessCityMsg('Secteur appliqué localement.');
    } finally {
      setUpdatingCity(false);
      setTimeout(() => setSuccessCityMsg(''), 3000);
      fetchData();
    }
  };

  const toggleAvailability = async () => {
    if (!livreurDetails) return;
    const newDispo = !livreurDetails.disponible;
    try {
      await apiService.patch(`/livreurs/${user.id}/disponibilite?disponible=${newDispo}`);
    } catch {}
    setLivreurDetails({ ...livreurDetails, disponible: newDispo });
  };

  const handleAccepterMission = async (missionId) => {
    try {
      setError('');
      await apiService.post(`/missions/${missionId}/accepter?livreurId=${user.id}`);
      fetchData();
    } catch (err) {
      setError("Erreur d'acceptation : " + err.message);
    }
  };

  const handleRefuserMission = async (missionId) => {
    if (!window.confirm('Voulez-vous vraiment décliner cette mission ?')) return;
    try {
      setError('');
      await apiService.post(`/missions/${missionId}/refuser`);
      fetchData();
    } catch (err) {
      setError('Erreur lors du refus : ' + err.message);
    }
  };

  const handleDemarrerMission = async (missionId) => {
    try {
      setError('');
      await apiService.patch(`/missions/${missionId}/statut?statut=EN_COURS`);
      fetchData();
    } catch (err) {
      setError('Erreur lors du démarrage : ' + err.message);
    }
  };

  const handleTerminerMission = async (missionId) => {
    try {
      setError('');
      await apiService.post(`/missions/${missionId}/terminer`);
      alert('Mission terminée avec succès !');
      fetchData();
    } catch (err) {
      setError('Erreur lors de la finalisation : ' + err.message);
    }
  };

  const handleDemanderAide = async (donId) => {
    try {
      setError('');
      await apiService.post(`/logistique/demande-aide?livreurId=${user.id}&donId=${donId}`);
      alert("Votre demande d'entraide de bénévoles a été publiée avec succès !");
    } catch (err) {
      setError("Erreur lors de la demande d'aide : " + err.message);
    }
  };

  const openIncidentModal = (missionId) => {
    setIncidentMissionId(missionId);
    setIncidentNotesText('');
    setShowIncidentModal(true);
  };

  const handleIncidentSubmit = async (e) => {
    e.preventDefault();
    if (!incidentNotesText.trim()) return;
    try {
      await apiService.post(`/missions/${incidentMissionId}/signaler-probleme?notes=${encodeURIComponent(incidentNotesText)}`);
      setShowIncidentModal(false);
      alert("Incident signalé à l'administration.");
      fetchData();
    } catch (err) {
      alert('Erreur lors du signalement : ' + err.message);
    }
  };

  // ── Computed stats ──
  const livraisons = missions.filter(m => m.type === 'LIVRAISON');
  const collectes = missions.filter(m => m.type === 'COLLECTE');

  const myMissions = missions.filter(m => m.livreur?.id === user.id);
  const myLivraisons = livraisons.filter(m => m.livreur?.id === user.id);
  const myCollectes = collectes.filter(m => m.livreur?.id === user.id);

  const currentCity = (villeFiltre || '').toLowerCase().trim();
  const disponiblesLivraisons = livraisons.filter(m =>
    (m.statut === 'DISPONIBLE' || m.statut === 'OUVERTE') && !m.livreur && isMissionInCity(m, currentCity)
  );
  const disponiblesCollectes = collectes.filter(m =>
    (m.statut === 'DISPONIBLE' || m.statut === 'OUVERTE') && !m.livreur && isMissionInCity(m, currentCity)
  );

  // ── Navigation pages ──
  const pages = [
    { key: 'DASHBOARD', label: '🏠 Tableau de Bord', emoji: '🏠' },
    { key: 'LIVRAISONS', label: '📦 Missions de Livraison', emoji: '📦', badge: disponiblesLivraisons.length },
    { key: 'COLLECTES', label: '🚛 Collectes', emoji: '🚛', badge: disponiblesCollectes.length },
  ];

  if (loading) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: '80px' }}>
        <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
        <div style={{ fontSize: '16px', color: 'var(--text-secondary)', fontWeight: '600' }}>Chargement des missions...</div>
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: '1200px', padding: '20px' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            Espace Livreur
          </h1>
          <p className="subtitle" style={{ margin: '4px 0 0' }}>
            Bonjour {user.prenom || user.nom} — Secteur : <b>{villeFiltre}</b>
          </p>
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
            gap: '16px'
          }}>
            <div>
              <div style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Statut</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: livreurDetails.disponible ? '#3ba876' : 'var(--text-secondary)', marginTop: '2px' }}>
                {livreurDetails.disponible ? '🟢 Disponible' : '⚫ Indisponible'}
              </div>
            </div>
            <button
              className={`btn btn-sm ${livreurDetails.disponible ? 'btn-red' : 'btn-green'}`}
              onClick={toggleAvailability}
              style={{ padding: '8px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}
            >
              {livreurDetails.disponible ? 'Passer indisponible' : 'Me rendre disponible'}
            </button>
          </div>
        )}
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{ padding: '14px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', border: '1px solid rgba(240,142,142,0.2)', borderRadius: '8px', marginBottom: '20px', fontSize: '13.5px' }}>
          ⚠️ {error}
        </div>
      )}



      {/* ══════════════════════════════════════════════════
          PAGE: TABLEAU DE BORD
      ══════════════════════════════════════════════════ */}
      {activePage === 'DASHBOARD' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Profil & Secteur */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
            <div className="card" style={{ padding: '20px', borderLeft: '4px solid #3b82f6' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Profil Livreur</div>
              <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Véhicule</div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>🚗 {livreurDetails?.vehicule || 'Véhicule standard'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Permis</div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>🪪 Catégorie {livreurDetails?.permisCategorie || 'B'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Missions Accomplies</div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>🏆 {livreurDetails?.nbMissionsEffectuees || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Note Moyenne</div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>⭐ {livreurDetails?.noteMoyenne?.toFixed(1) || '5.0'}/5</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Secteur de travail</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-glass)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '14px' }}
                  value={villeFiltre}
                  onChange={e => setVilleFiltre(e.target.value)}
                  placeholder="Ex: Rabat, Casablanca..."
                />
                <button className="btn btn-blue" style={{ padding: '8px 14px' }} onClick={handleSaveCity} disabled={updatingCity}>
                  Appliquer
                </button>
              </div>
              {successCityMsg && <small style={{ color: '#3ba876', fontWeight: '600', marginTop: '6px', display: 'block' }}>{successCityMsg}</small>}
            </div>
          </div>

          {/* Stats globales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { label: 'Livraisons disponibles', value: disponiblesLivraisons.length, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', icon: '📦', page: 'LIVRAISONS' },
              { label: 'Collectes disponibles', value: disponiblesCollectes.length, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', icon: '🚛', page: 'COLLECTES' },
              { label: 'Mes livraisons actives', value: myLivraisons.filter(m => m.statut === 'EN_COURS' || m.statut === 'ASSIGNEE').length, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', icon: '🚚', page: 'LIVRAISONS' },
              { label: 'Mes collectes actives', value: myCollectes.filter(m => m.statut === 'EN_COURS' || m.statut === 'ASSIGNEE').length, color: '#10b981', bg: 'rgba(16,185,129,0.08)', icon: '📥', page: 'COLLECTES' },
            ].map(s => (
              <div
                key={s.label}
                onClick={() => setActivePage(s.page)}
                style={{
                  background: s.bg,
                  border: `1px solid ${s.color}22`,
                  borderRadius: '14px',
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                  textAlign: 'center'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${s.color}22`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
              >
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>{s.icon}</div>
                <div style={{ fontSize: '28px', fontWeight: '800', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Aperçu récent des missions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Livraisons récentes */}
            <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="card-title">📦 Dernières Livraisons Disponibles</span>
                <button className="btn btn-blue btn-sm" onClick={() => setActivePage('LIVRAISONS')} style={{ padding: '6px 12px', fontSize: '12px' }}>Voir tout</button>
              </div>
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {disponiblesLivraisons.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Aucune livraison disponible dans votre secteur.
                  </div>
                ) : (
                  disponiblesLivraisons.slice(0, 3).map(m => (
                    <div key={m.id} style={{ padding: '12px 14px', background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)', borderRadius: '10px', fontSize: '13px' }}>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>#{m.id} – {m.description || 'Livraison'}</div>
                      <div style={{ color: 'var(--text-secondary)' }}>🛫 {m.adresseDepart} → 🛬 {m.adresseArrivee}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Collectes récentes */}
            <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="card-title">🚛 Dernières Collectes Disponibles</span>
                <button className="btn btn-white btn-sm" onClick={() => setActivePage('COLLECTES')} style={{ padding: '6px 12px', fontSize: '12px', color: '#d97706', borderColor: '#f59e0b' }}>Voir tout</button>
              </div>
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {disponiblesCollectes.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Aucune collecte disponible dans votre secteur.
                  </div>
                ) : (
                  disponiblesCollectes.slice(0, 3).map(m => (
                    <div key={m.id} style={{ padding: '12px 14px', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.1)', borderRadius: '10px', fontSize: '13px' }}>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>#{m.id} – {m.description || 'Collecte'}</div>
                      <div style={{ color: 'var(--text-secondary)' }}>🛫 {m.adresseDepart} → 🛬 {m.adresseArrivee}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Mes missions actives (toutes) */}
          {myMissions.filter(m => m.statut === 'EN_COURS' || m.statut === 'ASSIGNEE').length > 0 && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">⚡ Mes Missions Actives</span>
                <span className="badge badge-orange">{myMissions.filter(m => m.statut === 'EN_COURS' || m.statut === 'ASSIGNEE').length}</span>
              </div>
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {myMissions.filter(m => m.statut === 'EN_COURS' || m.statut === 'ASSIGNEE').map(m => (
                  <MissionCard
                    key={m.id}
                    m={m}
                    isAvailable={false}
                    onAccepter={handleAccepterMission}
                    onDemarrer={handleDemarrerMission}
                    onTerminer={handleTerminerMission}
                    onRefuser={handleRefuserMission}
                    onIncident={openIncidentModal}
                    onDemanderAide={handleDemanderAide}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          PAGE: MISSIONS DE LIVRAISON
      ══════════════════════════════════════════════════ */}
      {activePage === 'LIVRAISONS' && (
        <div>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
              📦 Missions de Livraison
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: '4px 0 0' }}>
              Livraison de dons alimentaires du stock aux bénéficiaires
            </p>
          </div>
          <MissionsPanel
            type="LIVRAISON"
            missions={missions}
            userId={user.id}
            city={currentCity}
            onAccepter={handleAccepterMission}
            onDemarrer={handleDemarrerMission}
            onTerminer={handleTerminerMission}
            onRefuser={handleRefuserMission}
            onIncident={openIncidentModal}
            onDemanderAide={handleDemanderAide}
          />
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          PAGE: COLLECTES
      ══════════════════════════════════════════════════ */}
      {activePage === 'COLLECTES' && (
        <div>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
              🚛 Missions de Collecte
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: '4px 0 0' }}>
              Collecte de dons alimentaires chez les donateurs pour les ramener à l'entrepôt
            </p>
          </div>
          <MissionsPanel
            type="COLLECTE"
            missions={missions}
            userId={user.id}
            city={currentCity}
            onAccepter={handleAccepterMission}
            onDemarrer={handleDemarrerMission}
            onTerminer={handleTerminerMission}
            onRefuser={handleRefuserMission}
            onIncident={openIncidentModal}
            onDemanderAide={handleDemanderAide}
          />
        </div>
      )}

      {/* ── Incident Modal ── */}
      {showIncidentModal && (
        <div className="overlay show" onClick={() => setShowIncidentModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px', padding: '24px' }}>
            <div className="modal-head" style={{ marginBottom: '16px' }}>
              <span className="modal-title">⚠️ Signaler un Problème / Retard</span>
              <button className="btn btn-white btn-sm" onClick={() => setShowIncidentModal(false)}>✕</button>
            </div>
            <form onSubmit={handleIncidentSubmit}>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>Description du retard ou de l'incident *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Ex: Embouteillages importants, retard estimé à 15 minutes..."
                  value={incidentNotesText}
                  onChange={e => setIncidentNotesText(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-glass)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-white" onClick={() => setShowIncidentModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-red">Envoyer l'alerte</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LivreurDashboard;
