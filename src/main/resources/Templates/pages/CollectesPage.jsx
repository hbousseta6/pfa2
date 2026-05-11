// Page pour les collectes
function CollectesPage() {
  const collectes = [
    { id: 1, titre: 'Collecte Carrefour', produits: 250, date: '2026-05-01' },
    { id: 2, titre: 'Collecte Marché', produits: 180, date: '2026-05-02' },
    { id: 3, titre: 'Collecte Restaurants', produits: 320, date: '2026-05-03' },
  ]

  return (
    <div className="page">
      <h1>📦 Collectes</h1>
      <p className="subtitle">Suivi des collectes d'aliments</p>

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{collectes.reduce((sum, c) => sum + c.produits, 0)}</div>
          <div className="stat-label">Produits collectés</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">🏪 Lieux de collecte</h3>
        </div>
        <div style={{ padding: '20px' }}>
          {collectes.map((collecte) => (
            <div key={collecte.id} style={{
              padding: '15px',
              marginBottom: '10px',
              background: '#f0fdf4',
              borderRadius: '8px'
            }}>
              <h4 style={{ margin: 0, marginBottom: '5px' }}>{collecte.titre}</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '13px' }}>
                📅 {collecte.date} | 🎁 {collecte.produits} produits
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CollectesPage
