import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/AuthContext';

// Composants
import Navigation from './components/Navigation';
import AiAssistant from './components/AiAssistant';
import Header from './components/Header';

// Pages
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/Dashboard';
import DonsPage from './pages/DonsPage';
import BeneficiairesPage from './pages/BeneficiairesPage';
import LivreursPage from './pages/LivreursPage';
import CollectesPage from './pages/CollectesPage';
import StocksPage from './pages/StocksPage';
import UtilisateursPage from './pages/UtilisateursPage';
import DemandesBeneficiairePage from './pages/DemandesBeneficiairePage';
import DemandesAdminPage from './pages/DemandesAdminPage';
import BenevolesPage from './pages/BenevolesPage';
import DonateursPage from './pages/DonateursPage';
import FournisseursStockagePage from './pages/FournisseursStockagePage';
import MissionsPage from './pages/MissionsPage';

// Contenu de l'application sécurisé par l'authentification
function AppContent() {
  const { user } = useAuth();

  // Si l'utilisateur n'est pas connecté, afficher uniquement la page de connexion
  if (!user) {
    return <LoginPage />;
  }

  // Si connecté, afficher la barre de navigation, l'assistant IA et le contenu de la page
  return (
    <div className="app-container">
      <Navigation />
      <div className="main-content">
        <Header />
        <AiAssistant />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profil" element={<ProfilePage />} />
          
          {/* Routes accessibles selon le rôle */}
          {(user.role === 'ADMINISTRATEUR' || user.role === 'DONATEUR' || user.role === 'BENEVOLE') && (
            <Route path="/dons" element={<DonsPage />} />
          )}
          
          {user.role === 'ADMINISTRATEUR' && (
            <>
              <Route path="/beneficiaires" element={<BeneficiairesPage />} />
              <Route path="/livreurs" element={<LivreursPage />} />
              <Route path="/utilisateurs" element={<UtilisateursPage />} />
              <Route path="/demandes-admin" element={<DemandesAdminPage />} />
              <Route path="/benevoles" element={<BenevolesPage />} />
              <Route path="/donateurs" element={<DonateursPage />} />
              <Route path="/fournisseurs-stockage" element={<FournisseursStockagePage />} />
              <Route path="/collectes" element={<CollectesPage />} />
              <Route path="/missions" element={<MissionsPage />} />
            </>
          )}

          {(user.role === 'ADMINISTRATEUR' || user.role === 'FOURNISSEUR_STOCKAGE') && (
            <Route path="/stocks" element={<StocksPage />} />
          )}

          {user.role === 'BENEFICIAIRE' && (
            <Route path="/demandes-dons" element={<DemandesBeneficiairePage />} />
          )}

          {user.role === 'LIVREUR' && (
            <>
              <Route path="/livraisons" element={<Dashboard />} />
              <Route path="/collectes" element={<Dashboard />} />
            </>
          )}

          {/* Fallback : toute URL inconnue → Dashboard */}
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </div>
    </div>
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
