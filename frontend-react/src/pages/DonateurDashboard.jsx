import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

function DonateurDashboard() {
  const { user } = useAuth();
  const [dons, setDons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Légumes frais');
  const [quantite, setQuantite] = useState('');
  const [unite, setUnite] = useState('kg');
  const [description, setDescription] = useState('');
  const [localisation, setLocalisation] = useState('');
  const [adresseCollecte, setAdresseCollecte] = useState('');
  const [dateExpiration, setDateExpiration] = useState('');
  const [creneauHoraire, setCreneauHoraire] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const data = await apiService.get(`/dons/donateur/${user.id}`);
      setDons(data || []);
      setError('');
    } catch (err) {
      console.error("Erreur chargement dons donateur:", err);
      setError("Impossible de charger votre historique de dons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();

    const ws = new WebSocket("ws://localhost:8081/ws");
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.event === "DON_UPDATE") {
          fetchDonations();
        }
      } catch (e) {
        if (event.data === "DON_UPDATE") {
          fetchDonations();
        }
      }
    };
    ws.onerror = (err) => console.error("WebSocket error:", err);
    return () => ws.close();
  }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    const donDetails = {
      titre: titre || `${categorie} de ${user.prenom}`,
      categorie,
      quantite: Number(quantite),
      unite,
      description,
      localisation: adresseCollecte,
      adresseCollecte,
      ville: localisation,
      creneauHoraire,
      dateExpiration: dateExpiration ? dateExpiration : null,
      statut: 'PUBLIE',
      donateur: { id: user.id }
    };

    try {
      await apiService.post('/dons', donDetails);
      setSuccessMsg('Votre don a été publié avec succès !');
      // Vider les champs
      setTitre('');
      setQuantite('');
      setDescription('');
      setAdresseCollecte('');
      setLocalisation('');
      setCreneauHoraire('');
      setDateExpiration('');
      // Rafraîchir l'historique
      fetchDonations();
      // Effacer le message après 3s
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError("Erreur lors de la publication de votre don : " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'PUBLIE': return 'badge-green';
      case 'EN_ATTENTE': return 'badge-orange';
      case 'ACCEPTE': return 'badge-blue';
      case 'VALIDE': return 'badge-blue';
      case 'COLLECTE': return 'badge-orange';
      case 'DISTRIBUE': return 'badge-gray';
      case 'ANNULE': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const getStatusLabel = (statut) => {
    switch (statut) {
      case 'PUBLIE': return 'Publié';
      case 'EN_ATTENTE': return 'En attente';
      case 'ACCEPTE': return 'Accepté';
      case 'VALIDE': return 'Validé';
      case 'COLLECTE': return 'Collecté';
      case 'DISTRIBUE': return 'Distribué';
      case 'ANNULE': return 'Annulé';
      default: return statut;
    }
  };

  const totalDons = dons.length;
  const totalQuantite = dons
    .filter(d => d.statut !== 'ANNULE')
    .reduce((sum, d) => sum + (d.quantite || 0), 0);

  return (
    <div className="page">
      <h1>Espace Donateur</h1>
      <p className="subtitle">Publiez vos dons et suivez leur impact en temps réel.</p>

      {/* Cartes d'impact */}
      <div className="stats">
        <div className="stat" style={{ borderLeft: '4px solid var(--green)' }}>
          <div className="stat-num" style={{ color: 'var(--green)' }}>{totalDons}</div>
          <div className="stat-label">Total de vos dons</div>
        </div>
        <div className="stat" style={{ borderLeft: '4px solid var(--accent)' }}>
          <div className="stat-num">{totalQuantite.toFixed(0)}</div>
          <div className="stat-label">Quantité offerte (kg, Litres, etc.)</div>
        </div>
        <div className="stat" style={{ borderLeft: '4px solid var(--orange)' }}>
          <div className="stat-num" style={{ color: 'var(--orange)' }}>
            {dons.filter(d => d.statut === 'DISTRIBUE').length}
          </div>
          <div className="stat-label">Dons distribués avec succès</div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '30px', alignItems: 'start' }}>
        
        {/* Formulaire de nouveau don */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🎁</span> Publier un nouveau Don
          </h2>

          {successMsg && (
            <div style={{ padding: '10px 14px', backgroundColor: 'var(--green-bg)', color: '#3ba876', border: '1px solid rgba(110,201,159,0.2)', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', fontWeight: '500' }}>
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Titre de votre don (Optionnel)</label>
              <input 
                type="text" 
                placeholder="Ex: Légumes frais, Sac de riz..." 
                value={titre}
                onChange={e => setTitre(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Catégorie *</label>
                <select value={categorie} onChange={e => setCategorie(e.target.value)} required>
                  <option value="Légumes frais">🥦 Légumes frais</option>
                  <option value="Légumes secs">🫘 Légumes secs (lentilles, pois chiches...)</option>
                  <option value="Fruits frais">🍎 Fruits frais</option>
                  <option value="Fruits secs">🥜 Fruits secs (noix, dattes...)</option>
                  <option value="Viande et poisson">🥩 Viande et poisson (froid requis)</option>
                  <option value="Produits laitiers">🥛 Produits laitiers (lait, fromage...)</option>
                  <option value="Pain et pâtisseries">🍞 Pain et pâtisseries</option>
                  <option value="Conserves">🥫 Conserves (boîtes, bocaux...)</option>
                  <option value="Céréales et féculents">🌾 Céréales et féculents (riz, pâtes, farine...)</option>
                  <option value="Huile et condiments">🫙 Huile, sucre, sel et condiments</option>
                  <option value="Boissons">🧃 Boissons (jus, eau...)</option>
                  <option value="Repas préparé">🍱 Repas préparé / plat cuisiné</option>
                  <option value="Autre alimentaire">🍽️ Autre aliment</option>
                </select>
              </div>

              <div className="form-group">
                <label>Unité *</label>
                <select value={unite} onChange={e => setUnite(e.target.value)} required>
                  <option value="kg">Kilogramme (kg)</option>
                  <option value="L">Litre (L)</option>
                  <option value="unité">Unité (pcs)</option>
                  <option value="boîte">Boîte</option>
                  <option value="sac">Sac</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Quantité exacte *</label>
                <input 
                  type="number" 
                  min="0.1" 
                  step="any"
                  placeholder="Ex: 10" 
                  value={quantite}
                  onChange={e => setQuantite(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date de péremption *</label>
                <input 
                  type="date" 
                  value={dateExpiration}
                  onChange={e => setDateExpiration(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Adresse de collecte *</label>
              <input 
                type="text" 
                placeholder="Ex: 12 Rue des fleurs" 
                value={adresseCollecte}
                onChange={e => setAdresseCollecte(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Ville *</label>
                <input 
                  type="text" 
                  placeholder="Ex: Paris, Casablanca..." 
                  value={localisation}
                  onChange={e => setLocalisation(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Créneau horaire de récupération *</label>
                <input 
                  type="text" 
                  placeholder="Ex: Lundi 14h-16h, Matinée de 8h à 12h..." 
                  value={creneauHoraire}
                  onChange={e => setCreneauHoraire(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '22px' }}>
              <label>Description du don</label>
              <textarea 
                rows="3" 
                placeholder="Détaillez le don (ex: Conserves, légumes frais du potager...)" 
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-green" style={{ width: '100%', padding: '12px' }} disabled={submitting}>
              {submitting ? 'Publication en cours...' : 'Publier mon don'}
            </button>
          </form>
        </div>

        {/* Historique personnel */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📜 Historique de vos contributions</span>
            <button className="btn btn-white btn-sm" onClick={fetchDonations}>Actualiser</button>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Chargement de votre historique...
            </div>
          ) : dons.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🤝</div>
              <p>Vous n'avez pas encore publié de don. Commencez dès maintenant !</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Don / Catégorie</th>
                    <th>Quantité</th>
                    <th>Adresse</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {dons.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{d.titre || `${d.categorie}`}</div>
                        <div style={{ fontSize: '12px', color: 'var(--accent)', marginTop: '2px' }}>🕒 Créneau : {d.creneauHoraire || '—'}</div>
                        {d.description && <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{d.description}</div>}
                      </td>
                      <td style={{ fontWeight: '600' }}>{d.quantite} {d.unite}</td>
                      <td>
                        <div><b>{d.ville || '—'}</b></div>
                        <small style={{ color: 'var(--text-secondary)' }}>{d.adresseCollecte || d.localisation || '—'}</small>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(d.statut)}`}>
                          {getStatusLabel(d.statut)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default DonateurDashboard;
