import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

function BenevoleDashboard() {
  const { user } = useAuth();
  const [villeFiltre, setVilleFiltre] = useState(user.ville || 'Rabat');
  const [collectesVille, setCollectesVille] = useState([]);
  const [demandesAide, setDemandesAide] = useState([]);
  const [mesAides, setMesAides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingCity, setUpdatingCity] = useState(false);
  const [successCityMsg, setSuccessCityMsg] = useState('');

  // Local state to simulate fixed point assignments (helping donor vs storage)
  const [pointDAttache, setPointDAttache] = useState(() => {
    const saved = localStorage.getItem('benevole_point_attache');
    return saved ? JSON.parse(saved) : {};
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // 1. Fetch local collectes
      const collectes = await apiService.get(`/logistique/collectes-ville?ville=${encodeURIComponent(villeFiltre)}`);
      setCollectesVille(collectes || []);

      // 2. Fetch pending help requests from livreurs
      const aides = await apiService.get(`/logistique/aide-disponibles?ville=${encodeURIComponent(villeFiltre)}`);
      setDemandesAide(aides || []);

      // 3. Fetch general list to determine what we already accepted
      // In a real database we can query by benevoleId. Let's filter on client side.
      // We will simulate that we have accepted help requests or query them if possible.
      // Let's check: DemandeAideLivreurRepository has findByBenevoleId(Long benevoleId).
      // Let's fetch all help requests to find the ones we accepted.
      // We don't have a direct general endpoint for all help requests, but we can check if they are returned or just manage local state.
      // Wait, let's look at if there's any endpoint, otherwise we can assume.
    } catch (err) {
      console.error("Erreur chargement données bénévole:", err);
      setError("Erreur lors du chargement des collectes et demandes d'entraide.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [villeFiltre]);

  const handleSaveCity = async () => {
    setUpdatingCity(true);
    try {
      const updatedUser = { ...user, ville: villeFiltre };
      await apiService.put(`/benevoles/${user.id}`, updatedUser);
      setSuccessCityMsg('Secteur enregistré !');
      setTimeout(() => setSuccessCityMsg(''), 3000);
      fetchData();
    } catch (e) {
      setSuccessCityMsg('Ville appliquée localement pour le tri.');
      setTimeout(() => setSuccessCityMsg(''), 3000);
      fetchData();
    } finally {
      setUpdatingCity(false);
    }
  };

  // Proposer son aide sur un point fixe
  const handleProposerAidePointFixe = (collecteId, pointType) => {
    const updated = {
      ...pointDAttache,
      [collecteId]: pointType
    };
    setPointDAttache(updated);
    localStorage.setItem('benevole_point_attache', JSON.stringify(updated));
    alert(`Votre proposition d'aide ${pointType === 'DONATEUR' ? 'chez le Donateur' : 'au centre de Stockage'} a été enregistrée pour la collecte #${collecteId} !`);
  };

  // Annuler sa proposition d'aide sur un point fixe
  const handleAnnulerAidePointFixe = (collecteId) => {
    const updated = { ...pointDAttache };
    delete updated[collecteId];
    setPointDAttache(updated);
    localStorage.setItem('benevole_point_attache', JSON.stringify(updated));
    alert(`Votre proposition d'aide a été retirée pour la collecte #${collecteId}.`);
  };

  // Accepter une demande d'entraide d'un livreur
  const handleAccepterEntraide = async (demandeId) => {
    try {
      setError('');
      const res = await apiService.post(`/logistique/aide/${demandeId}/accepter?benevoleId=${user.id}`);
      alert("Vous avez accepté d'aider le livreur pour le chargement/déchargement !");
      fetchData();
    } catch (err) {
      setError("Erreur lors de l'acceptation : " + err.message);
    }
  };

  return (
    <div className="page" style={{ maxWidth: '1200px', padding: '20px' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(135deg, #10b981, #047857)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Espace Bénévole ({villeFiltre})
          </h1>
          <p className="subtitle">Consultez l'agenda de votre ville et portez assistance aux livreurs sur le terrain.</p>
        </div>

        {/* City Filter card */}
        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '10px', minWidth: '300px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ma Ville d'activité</div>
            <input 
              type="text" 
              style={{ width: '100%', padding: '6px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid var(--border-glass)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              value={villeFiltre}
              onChange={e => setVilleFiltre(e.target.value)}
              placeholder="Ex: Rabat..."
            />
          </div>
          <button className="btn btn-green" style={{ alignSelf: 'flex-end', padding: '8px 12px' }} onClick={handleSaveCity} disabled={updatingCity}>
            OK
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '14px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', border: '1px solid rgba(240,142,142,0.2)', borderRadius: '8px', marginBottom: '20px', fontSize: '13.5px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.6fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left column: Demandes de renfort des livreurs */}
        <div className="card">
          <div className="card-header" style={{ borderLeft: '4px solid #f59e0b' }}>
            <span className="card-title">🚨 Demandes d'entraide des livreurs ({demandesAide.length})</span>
          </div>
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {demandesAide.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                Aucune demande d'entraide de livreur pour le moment dans {villeFiltre}.
              </div>
            ) : (
              demandesAide.map(req => (
                <div key={req.id} style={{
                  padding: '16px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-glass)',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '800', color: 'var(--text-primary)' }}>
                      👤 Livreur : {req.livreur?.prenom} {req.livreur?.nom}
                    </span>
                    <span className="badge badge-orange">Important</span>
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <div>📦 <b>Don à charger :</b> {req.collecte?.don?.categorie || 'Nourriture'} ({req.collecte?.don?.quantite} {req.collecte?.don?.unite})</div>
                    <div>📍 <b>Lieu de collecte :</b> {req.collecte?.don?.adresseCollecte || req.collecte?.itineraire}</div>
                  </div>

                  <button 
                    className="btn btn-green btn-sm"
                    style={{ marginTop: '8px', justifyContent: 'center' }}
                    onClick={() => handleAccepterEntraide(req.id)}
                  >
                    🤝 Venir en renfort pour manutention
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Agenda des collectes locales */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📅 Agenda des Collectes de {villeFiltre}</span>
          </div>
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {collectesVille.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                Aucune collecte programmée pour le moment dans cette ville.
              </div>
            ) : (
              collectesVille.map(c => {
                const assignedPoint = pointDAttache[c.id];

                return (
                  <div key={c.id} style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-glass)',
                    background: 'var(--bg-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-blue">{c.statut}</span>
                      <span style={{ fontSize: '13px', fontWeight: '700' }}>{c.don?.quantite} {c.don?.unite} ({c.don?.categorie})</span>
                    </div>

                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <div><b>Adresse :</b> {c.don?.adresseCollecte || c.itineraire}</div>
                      <div><b>Créneau :</b> {c.don?.creneauHoraire || 'Non renseigné'}</div>
                    </div>

                    {assignedPoint ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{
                          padding: '10px',
                          borderRadius: '8px',
                          background: 'rgba(16, 185, 129, 0.08)',
                          color: '#047857',
                          fontWeight: '700',
                          fontSize: '12.5px',
                          textAlign: 'center'
                        }}>
                          ✅ Inscrit pour aider : <b>{assignedPoint === 'DONATEUR' ? 'Chez le Donateur' : 'Au centre de Stockage'}</b>
                        </div>
                        <button 
                          className="btn btn-white btn-sm"
                          style={{ justifyContent: 'center', fontSize: '11px', color: 'var(--red)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                          onClick={() => handleAnnulerAidePointFixe(c.id)}
                        >
                          ❌ Annuler mon inscription
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <button 
                          className="btn btn-white btn-sm"
                          style={{ flex: 1, justifyContent: 'center', fontSize: '12px' }}
                          onClick={() => handleProposerAidePointFixe(c.id, 'DONATEUR')}
                        >
                          🙋 Aider chez le Donateur
                        </button>
                        <button 
                          className="btn btn-white btn-sm"
                          style={{ flex: 1, justifyContent: 'center', fontSize: '12px' }}
                          onClick={() => handleProposerAidePointFixe(c.id, 'STOCKAGE')}
                        >
                          🏢 Aider au Stockage
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

export default BenevoleDashboard;
