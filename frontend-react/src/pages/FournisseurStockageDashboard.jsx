import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

function FournisseurStockageDashboard() {
  const { user } = useAuth();
  const [villeFiltre, setVilleFiltre] = useState(user.ville || 'Rabat');
  const [collectesVille, setCollectesVille] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [alertesIA, setAlertesIA] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingCity, setUpdatingCity] = useState(false);
  const [successCityMsg, setSuccessCityMsg] = useState('');

  // Storage capacities
  const [chambreFroideCap, setChambreFroideCap] = useState(0); // % full
  const [etagereSecCap, setEtagereSecCap] = useState(0); // % full

  // CRUD Stock Modale
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedStockId, setSelectedStockId] = useState(null);
  
  const initialStockForm = {
    categorie: 'Frais',
    quantite: 0,
    conditionConservation: 'Chambre Froide',
    temperatureRequise: 4,
    seuilMinimum: 50,
    dateExpiration: ''
  };
  const [stockFormData, setStockFormData] = useState(initialStockForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // 1. Fetch arriving collectes for the selected city
      const collectes = await apiService.get(`/logistique/collectes-ville?ville=${encodeURIComponent(villeFiltre)}`);
      setCollectesVille(collectes || []);

      // 2. Fetch current stocks
      const stockRes = await apiService.get('/stocks');
      setStocks(stockRes || []);

      // 3. Fetch non-treated AI alerts
      const alertsRes = await apiService.get('/alertes-ia/non-traitees');
      setAlertesIA(alertsRes || []);

      // Recalculate capacities based on real warehouse stocks
      let totalFrais = 0;
      let totalSec = 0;
      (stockRes || []).forEach(s => {
        const cat = (s.categorie || '').toLowerCase();
        if (cat.includes('frais') || cat.includes('viande') || cat.includes('poisson')) {
          totalFrais += s.quantite || 0;
        } else {
          totalSec += s.quantite || 0;
        }
      });
      // Adjust simulated visual progress bars based on their own stock
      setChambreFroideCap(Math.min(98, Math.max(5, Math.round(totalFrais * 0.1))));
      setEtagereSecCap(Math.min(98, Math.max(10, Math.round(totalSec * 0.05))));

    } catch (err) {
      console.error("Erreur chargement stockage:", err);
      setError("Erreur lors du chargement des arrivages, des stocks ou des alertes IA.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const ws = new WebSocket("ws://localhost:8081/ws");
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.event === "STOCK_UPDATE" || payload.event === "MISSION_UPDATE" || payload.event === "DON_UPDATE") {
          fetchData();
        }
      } catch (e) {
        if (event.data === "STOCK_UPDATE" || event.data === "MISSION_UPDATE" || event.data === "DON_UPDATE") {
          fetchData();
        }
      }
    };
    ws.onerror = (err) => console.error("WebSocket error:", err);
    return () => ws.close();
  }, [villeFiltre]);

  const handleSaveCity = async () => {
    setUpdatingCity(true);
    try {
      const updatedUser = { ...user, ville: villeFiltre };
      await apiService.put(`/fournisseurs-stockage/${user.id}`, updatedUser);
      setSuccessCityMsg('Entrepot localisé !');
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

  // Reception Validation
  const handleValiderReception = async (collecteId, dlcValides) => {
    try {
      setError('');
      await apiService.post(`/logistique/collectes/${collecteId}/scan-fournisseur?dlcValidees=${dlcValides}`);
      if (dlcValides) {
        alert("Contrôle DLC strict validé. Réception enregistrée et marchandise stockée !");
      } else {
        alert("Alerte DLC expirée / Mauvaise qualité : La marchandise a été refusée et jetée.");
      }
      fetchData();
    } catch (err) {
      setError("Erreur lors de la validation : " + err.message);
    }
  };

  // Recommander la zone de stockage idéale
  const getRecommandationZone = (categorie) => {
    const cat = (categorie || '').toLowerCase();
    if (cat.includes('frais') || cat.includes('viande') || cat.includes('poisson')) {
      return { zone: "Chambre Froide (Frais)", style: { color: '#0284c7', fontWeight: '800' } };
    } else {
      return { zone: "Étagère standard (Sec)", style: { color: '#b45309', fontWeight: '800' } };
    }
  };

  // AI Alerts Treat
  const handleResolveAlerte = async (alerteId) => {
    try {
      setError('');
      await apiService.patch(`/alertes-ia/${alerteId}/traiter`);
      alert("Alerte IA marquée comme résolue.");
      fetchData();
    } catch (err) {
      alert("Erreur lors du traitement de l'alerte : " + err.message);
    }
  };

  // Open Add/Edit Stock Modale
  const handleOpenStockModal = (stock = null) => {
    if (stock) {
      setSelectedStockId(stock.id);
      setStockFormData({
        categorie: stock.categorie || 'Frais',
        quantite: stock.quantite || 0,
        conditionConservation: stock.conditionConservation || 'Chambre Froide',
        temperatureRequise: stock.temperatureRequise || 4,
        seuilMinimum: stock.seuilMinimum || 50,
        dateExpiration: stock.dateExpiration || ''
      });
    } else {
      setSelectedStockId(null);
      setStockFormData(initialStockForm);
    }
    setShowStockModal(true);
  };

  // Save/Update Stock
  const handleSaveStock = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const data = {
        ...stockFormData,
        quantite: Number(stockFormData.quantite),
        temperatureRequise: Number(stockFormData.temperatureRequise),
        seuilMinimum: Number(stockFormData.seuilMinimum),
        fournisseur: { id: user.id }
      };

      if (selectedStockId) {
        await apiService.put(`/stocks/${selectedStockId}`, data);
        alert("Stock mis à jour avec succès.");
      } else {
        await apiService.post('/stocks', data);
        alert("Nouveau stock ajouté avec succès.");
      }
      setShowStockModal(false);
      fetchData();
    } catch (err) {
      setError("Erreur lors de l'enregistrement du stock : " + err.message);
    }
  };

  // Delete Stock
  const handleDeleteStock = async (stockId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet élément du stock ?")) return;
    try {
      setError('');
      await apiService.delete(`/stocks/${stockId}`);
      alert("Élément de stock supprimé.");
      fetchData();
    } catch (err) {
      setError("Erreur lors de la suppression : " + err.message);
    }
  };

  return (
    <div className="page" style={{ maxWidth: '1200px', padding: '20px' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(135deg, #0284c7, #0369a1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Espace Stockage ({villeFiltre})
          </h1>
          <p className="subtitle">Pilotez les arrivées de dons, gérez les chambres froides et validez la qualité.</p>
        </div>

        {/* City Filter */}
        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '10px', minWidth: '300px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Hub Logistique (Ville)</div>
            <input 
              type="text" 
              style={{ width: '100%', padding: '6px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid var(--border-glass)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              value={villeFiltre}
              onChange={e => setVilleFiltre(e.target.value)}
              placeholder="Ex: Rabat..."
            />
          </div>
          <button className="btn btn-blue" style={{ alignSelf: 'flex-end', padding: '8px 12px' }} onClick={handleSaveCity} disabled={updatingCity}>
            OK
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '14px', backgroundColor: 'var(--red-bg)', color: '#d46a6a', border: '1px solid rgba(240,142,142,0.2)', borderRadius: '8px', marginBottom: '20px', fontSize: '13.5px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* AI Alerts Card */}
      <div className="card" style={{ borderLeft: '4px solid var(--red)', marginBottom: '24px' }}>
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px' }}>🤖</span>
          <span className="card-title" style={{ flex: 1 }}>Alertes & Anomalies Détectées par l'IA</span>
          <span className="badge badge-red">{alertesIA.length} alerte(s) active(s)</span>
        </div>
        <div style={{ padding: '20px' }}>
          {alertesIA.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '10px', fontWeight: '500' }}>
              ✅ Aucune anomalie détectée par l'IA dans les stocks ou les livraisons. Tout est conforme !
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
                      <strong style={{ fontSize: '14px' }}>Alerte #{a.id} - {a.type}</strong>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0' }}>
                      {a.message}
                    </p>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      💡 <i>{a.recommandation}</i>
                    </div>
                  </div>
                  <button
                    className="btn btn-white btn-sm"
                    onClick={() => handleResolveAlerte(a.id)}
                  >
                    Ignorer / Résolue
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Infrastructures de Stockage Capacities */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        
        {/* Chambres Froides */}
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #0ea5e9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <strong style={{ fontSize: '15px' }}>❄️ Chambres Froides (Produits Frais)</strong>
            <span style={{ fontSize: '13px', color: '#0284c7', fontWeight: '800' }}>{chambreFroideCap}% Rempli</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${chambreFroideCap}%`, height: '100%', background: '#0ea5e9', borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
          </div>
          <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>Température cible : 2°C à 4°C (Viande, Poisson, Laitages)</small>
        </div>

        {/* Étagères Sec */}
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <strong style={{ fontSize: '15px' }}>📦 Étagères & Palettes (Épicerie Sec)</strong>
            <span style={{ fontSize: '13px', color: '#b45309', fontWeight: '800' }}>{etagereSecCap}% Rempli</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${etagereSecCap}%`, height: '100%', background: '#f59e0b', borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
          </div>
          <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>Température ambiante (Fruits secs, Légumes secs, Conserves)</small>
        </div>

      </div>

      {/* Main Grid: Arrivals & Stock Levels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Arrivals Panel */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🚛 Arrivées et Livraisons</span>
          </div>
          <div style={{ padding: '20px' }}>
            {collectesVille.filter(c => c.statut === 'EN_COURS' || c.statut === 'PLANIFIEE' || (c.statut === 'TERMINEE' && !c.qrCodeFournisseurScanne)).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                Aucune livraison en cours ou planifiée dans votre zone.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {collectesVille.filter(c => c.statut === 'EN_COURS' || c.statut === 'PLANIFIEE' || (c.statut === 'TERMINEE' && !c.qrCodeFournisseurScanne)).map(c => {
                  const recZone = getRecommandationZone(c.don?.categorie);
                  return (
                    <div key={c.id} style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-glass)',
                      background: 'var(--bg-secondary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '800' }}>Collecte #{c.id}</span>
                        <span className={`badge ${c.statut === 'EN_COURS' ? 'badge-orange' : c.statut === 'TERMINEE' ? 'badge-green' : 'badge-blue'}`}>
                          {c.statut === 'TERMINEE' ? 'ARRIVÉ (En attente validation)' : c.statut}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <div>📦 <b>Don :</b> {c.don?.categorie || 'Nourriture'} ({c.don?.quantite} {c.don?.unite})</div>
                        <div>🚚 <b>Livreur :</b> {c.livreur ? `${c.livreur.prenom} ${c.livreur.nom}` : 'Non assigné'}</div>
                        <div style={{ marginTop: '4px' }}>
                          📍 Zone Idéale : <span style={recZone.style}>{recZone.zone}</span>
                        </div>
                      </div>

                      {(c.statut === 'EN_COURS' || (c.statut === 'TERMINEE' && !c.qrCodeFournisseurScanne)) && (
                        <div style={{
                          marginTop: '10px',
                          padding: '12px',
                          border: '1px solid rgba(2, 132, 199, 0.15)',
                          background: 'var(--bg-primary)',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}>
                          <strong style={{ fontSize: '12px', color: 'var(--text-primary)' }}>🛠️ Contrôle strict d'accueil :</strong>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              className="btn btn-green btn-sm"
                              style={{ flex: 1, justifyContent: 'center' }}
                              onClick={() => handleValiderReception(c.id, true)}
                            >
                              ✅ DLC & Qualité OK (Stocker)
                            </button>
                            <button 
                              className="btn btn-red btn-sm"
                              style={{ flex: 1, justifyContent: 'center' }}
                              onClick={() => handleValiderReception(c.id, false)}
                            >
                              ❌ DLC Expirée / Refus
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Local Stock Levels */}
        <div className="card">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="card-title">📊 Éléments dans votre entrepôt</span>
            <button className="btn btn-green btn-sm" onClick={() => handleOpenStockModal()}>+ Ajouter un stock</button>
          </div>
          <div style={{ padding: '20px' }}>
            {stocks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                Aucun stock disponible dans votre entrepôt. Ajoutez-en un pour commencer !
              </div>
            ) : (
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Catégorie</th>
                    <th>Quantité</th>
                    <th>Conservation</th>
                    <th>Température</th>
                    <th>Seuil Min</th>
                    <th>Expiration</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stocks.map(s => (
                    <tr key={s.id}>
                      <td><b>{s.categorie}</b></td>
                      <td style={{ fontWeight: '700' }}>{s.quantite} {s.unite || 'kg'}</td>
                      <td style={{ fontSize: '12.5px' }}>{s.conditionConservation || 'Ambiante'}</td>
                      <td style={{ fontSize: '12.5px' }}>{s.temperatureRequise !== null ? `${s.temperatureRequise}°C` : '—'}</td>
                      <td style={{ fontSize: '12.5px' }}>
                        <span className={`badge ${s.quantite <= (s.seuilMinimum || 0) ? 'badge-red' : 'badge-gray'}`}>
                          {s.seuilMinimum || 0} kg
                        </span>
                      </td>
                      <td style={{ fontSize: '12.5px', color: 'var(--red)', fontWeight: 'bold' }}>
                        {s.dateExpiration || '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button className="btn btn-white btn-sm" onClick={() => handleOpenStockModal(s)}>✏️</button>
                          <button className="btn btn-red btn-sm" onClick={() => handleDeleteStock(s.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>

      {/* CRUD Stock Modal */}
      {showStockModal && (
        <div className="overlay show" onClick={(e) => e.target.className.includes('overlay') && setShowStockModal(false)}>
          <div className="modal" style={{ maxWidth: '500px' }}>
            <div className="modal-head">
              <span className="modal-title">{selectedStockId ? "Modifier l'élément de stock" : "Nouvel élément de stock"}</span>
              <button className="btn btn-white btn-sm" onClick={() => setShowStockModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveStock}>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Catégorie de produits *</label>
                    <select 
                      value={stockFormData.categorie} 
                      onChange={e => setStockFormData({ ...stockFormData, categorie: e.target.value })}
                    >
                      <option value="Frais">Frais (Laitages, desserts)</option>
                      <option value="Viande & Poisson">Viande & Poisson</option>
                      <option value="Fruits & Légumes">Fruits & Légumes</option>
                      <option value="Épicerie Sucrée">Épicerie Sucrée</option>
                      <option value="Épicerie Salée">Épicerie Salée</option>
                      <option value="Sec">Sec (Conserves, pâtes)</option>
                      <option value="Boissons">Boissons</option>
                      <option value="Pain & Boulangerie">Pain & Boulangerie</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Quantité actuelle (kg/unités) *</label>
                    <input 
                      type="number" 
                      min="0"
                      required
                      value={stockFormData.quantite} 
                      onChange={e => setStockFormData({ ...stockFormData, quantite: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Condition de conservation</label>
                    <select 
                      value={stockFormData.conditionConservation} 
                      onChange={e => setStockFormData({ ...stockFormData, conditionConservation: e.target.value })}
                    >
                      <option value="Chambre Froide">❄️ Chambre Froide</option>
                      <option value="Réfrigérateur">🧊 Réfrigérateur</option>
                      <option value="Étagère Sec">📦 Étagère Sec / Température Ambiante</option>
                      <option value="Congélateur">⚠️ Congélateur</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Température requise (°C) *</label>
                    <input 
                      type="number" 
                      required
                      value={stockFormData.temperatureRequise} 
                      onChange={e => setStockFormData({ ...stockFormData, temperatureRequise: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Seuil d'alerte minimum (kg/unités) *</label>
                    <input 
                      type="number" 
                      min="0"
                      required
                      value={stockFormData.seuilMinimum} 
                      onChange={e => setStockFormData({ ...stockFormData, seuilMinimum: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Date d'expiration *</label>
                    <input 
                      type="date" 
                      required
                      value={stockFormData.dateExpiration || ''} 
                      onChange={e => setStockFormData({ ...stockFormData, dateExpiration: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-actions" style={{ marginTop: '20px' }}>
                  <button type="button" className="btn btn-white" onClick={() => setShowStockModal(false)}>Annuler</button>
                  <button type="submit" className="btn btn-green">Enregistrer</button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default FournisseurStockageDashboard;
