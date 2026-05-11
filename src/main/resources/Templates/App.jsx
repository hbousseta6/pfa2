import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

// Composants
import Navigation from './components/Navigation'

// Pages
import Dashboard from './pages/Dashboard'
import DonsPage from './pages/DonsPage'
import LivreursPage from './pages/LivreursPage'
import MissionsPage from './pages/MissionsPage'
import CollectesPage from './pages/CollectesPage'
import BeneficiairesPage from './pages/BeneficiairesPage'

// Application principale avec routage
function App() {
  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dons" element={<DonsPage />} />
        <Route path="/livreurs" element={<LivreursPage />} />
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/collectes" element={<CollectesPage />} />
        <Route path="/beneficiaires" element={<BeneficiairesPage />} />
      </Routes>
    </Router>
  )
}

export default App
