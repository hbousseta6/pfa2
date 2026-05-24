import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/AuthContext';

// Composants
import Navigation from './components/Navigation';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import DonsPage from './pages/DonsPage';
import BeneficiairesPage from './pages/BeneficiairesPage';
import LivreursPage from './pages/LivreursPage';
import CollectesPage from './pages/CollectesPage';
import MissionsPage from './pages/MissionsPage';
import StocksPage from './pages/StocksPage';
import UtilisateursPage from './pages/UtilisateursPage';
import DemandesBeneficiairePage from './pages/DemandesBeneficiairePage';
import DemandesAdminPage from './pages/DemandesAdminPage';

// Contenu de l'application sécurisé par l'authentification
function AppContent() {
  const { user } = useAuth();

  // Si l'utilisateur n'est pas connecté, afficher uniquement la page de connexion
  if (!user) {
    return <LoginPage />;
  }

  // Si connecté, afficher la barre de navigation et le contenu de la page
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dons" element={<DonsPage />} />
        <Route path="/beneficiaires" element={<BeneficiairesPage />} />
        <Route path="/livreurs" element={<LivreursPage />} />
        <Route path="/collectes" element={<CollectesPage />} />
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/stocks" element={<StocksPage />} />
        {user.role === 'ADMINISTRATEUR' && (
          <>
            <Route path="/utilisateurs" element={<UtilisateursPage />} />
            <Route path="/demandes-admin" element={<DemandesAdminPage />} />
          </>
        )}
        {user.role === 'BENEFICIAIRE' && (
          <Route path="/demandes-dons" element={<DemandesBeneficiairePage />} />
        )}
      </Routes>
    </>
  );
}

// Application principale avec le fournisseur de contexte d'authentification
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
