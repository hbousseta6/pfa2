// Page pour les missions
function MissionsPage() {
  const missions = [
    { id: 1, titre: 'Distribution Casablanca', date: '2026-05-10', statut: 'En cours' },
    { id: 2, titre: 'Collecte Fès', date: '2026-05-12', statut: 'Programmée' },
    { id: 3, titre: 'Distribution Rabat', date: '2026-05-08', statut: 'Complétée' },
  ]

  return (
    <div className="page">
      <h1>📋 Missions</h1>
      <p className="subtitle">Suivi des missions de distribution</p>

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{missions.length}</div>
          <div className="stat-label">Total de missions</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📅 Calendrier des missions</h3>
        </div>
        <div style={{ padding: '20px' }}>
          {missions.map((mission) => (
            <div key={mission.id} style={{
              padding: '15px',
              marginBottom: '10px',
              border: '1px solid #d1fae5',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h4 style={{ margin: 0, marginBottom: '5px' }}>{mission.titre}</h4>
                <p style={{ margin: 0, color: '#666', fontSize: '13px' }}>📅 {mission.date}</p>
              </div>
              <span style={{
                padding: '6px 12px',
                borderRadius: '6px',
                background: mission.statut === 'Complétée' ? '#d1fae5' : '#fef3c7',
                color: mission.statut === 'Complétée' ? '#166534' : '#92400e',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {mission.statut}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MissionsPage
