// Composant réutilisable pour afficher une fiche d'information
function InfoCard({ titre, contenu, emoji = 'ℹ️' }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{emoji} {titre}</h3>
      </div>
      <div style={{ padding: '20px' }}>
        {typeof contenu === 'string' ? <p>{contenu}</p> : contenu}
      </div>
    </div>
  )
}

export default InfoCard
