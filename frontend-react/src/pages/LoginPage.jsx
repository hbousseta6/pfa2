import React, { useState } from 'react';
import { useAuth } from '../services/AuthContext';

function LoginPage() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  
  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Register fields
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telephone, setTelephone] = useState('');
  const [role, setRole] = useState('DONATEUR');
  const [ville, setVille] = useState('Rabat');
  
  // Feedback states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err) {
      setError(err.message || 'Identifiants incorrects ou compte en attente de validation.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    const userData = {
      nom,
      prenom,
      email,
      motDePasse: password,
      telephone,
      role,
      ville
    };

    try {
      await register(userData);
      setSuccess('Compte créé avec succès ! En attente de validation par l\'administrateur.');
      // Vider les champs
      setNom('');
      setPrenom('');
      setEmail('');
      setPassword('');
      setTelephone('');
      setVille('Rabat');
      // Repasser sur connexion après 3s
      setTimeout(() => {
        setIsLogin(true);
        setError('');
        setSuccess('');
      }, 3500);
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du compte. Email peut-être déjà pris.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      background: 'var(--bg-cream)',
      zIndex: 1000,
      overflow: 'hidden'
    }}>
      {/* Panneau gauche : Brand Info (Masqué sur mobile via CSS) */}
      <div className="login-brand-panel" style={{
        flex: '1.2',
        background: 'var(--bg-dark-green)',
        color: '#ffffff',
        padding: '50px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Cercles décoratifs pastel */}
        <div style={{
          position: 'absolute',
          width: '350px',
          height: '350px',
          borderRadius: '50%',
          background: 'rgba(184, 216, 192, 0.06)',
          top: '-100px',
          left: '-100px'
        }} />
        <div style={{
          position: 'absolute',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'rgba(245, 230, 211, 0.04)',
          bottom: '-50px',
          right: '-50px'
        }} />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{
            fontSize: '24px',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: '900',
            letterSpacing: '-0.8px',
            color: '#ffffff'
          }}>
            Gestion<span style={{ color: 'var(--bg-beige)' }}>Dons</span>
          </h2>
        </div>

        <div style={{ position: 'relative', zIndex: 2, margin: 'auto 0' }}>
          <h1 style={{
            fontSize: '38px',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: '800',
            lineHeight: '1.25',
            color: '#ffffff',
            marginBottom: '16px'
          }}>
            Luttons ensemble contre le <span style={{ color: 'var(--bg-beige)' }}>gaspillage</span>.
          </h1>
          <p style={{
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '15px',
            lineHeight: '1.6',
            maxWidth: '440px',
            marginBottom: '36px',
            fontWeight: '500'
          }}>
            Une solution moderne reliant donateurs, livreurs, bénévoles et bénéficiaires pour optimiser et sécuriser l'aide alimentaire.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ background: 'rgba(255,255,255,0.08)', width: '42px', height: '42px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              </span>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--bg-beige)' }}>Publication simplifiée</h4>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>Donateurs, publiez vos excédents en quelques clics.</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ background: 'rgba(255,255,255,0.08)', width: '42px', height: '42px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 001 1h2m4-3a2 2 0 00-2-2h-3V7a1 1 0 00-1-1H9" /></svg>
              </span>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--bg-beige)' }}>Logistique Intelligente</h4>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>Planification de tournées et entraide de manutention.</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ background: 'rgba(255,255,255,0.08)', width: '42px', height: '42px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              </span>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--bg-beige)' }}>Gestion froide & Alertes IA</h4>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>Contrôles stricts de DLC et alertes de conservation.</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, fontSize: '12px', color: 'rgba(255, 255, 255, 0.4)', fontWeight: '500' }}>
          Plateforme Solidaire © {new Date().getFullYear()} GestionDons.
        </div>
      </div>

      {/* Panneau droit : Formulaires */}
      <div style={{
        flex: '1',
        padding: '30px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflowY: 'auto'
      }}>
        
        <div style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border-glass)',
          boxShadow: 'var(--shadow-hover)',
          padding: '36px',
          animation: 'modalIn 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}>
          
          <div style={{ textAlign: 'center', marginBottom: '26px' }}>
            <h2 style={{
              fontSize: '24px',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: '800',
              color: 'var(--bg-dark-green)',
              letterSpacing: '-0.5px'
            }}>
              {isLogin ? 'Ravi de vous revoir !' : 'Créez votre compte'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginTop: '6px', fontWeight: '500' }}>
              {isLogin ? 'Connectez-vous à votre espace personnel' : 'Rejoignez notre réseau de solidarité'}
            </p>
          </div>

          {error && (
            <div className="badge-red" style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div className="badge-green" style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {success}
            </div>
          )}

          {isLogin ? (
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label>Adresse Email</label>
                <input
                  type="email"
                  placeholder="nom@exemple.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label>Mot de passe</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-green" disabled={loading} style={{ width: '100%', padding: '12px' }}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    placeholder="Dupont"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Prénom</label>
                  <input
                    type="text"
                    placeholder="Jean"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Adresse Email</label>
                <input
                  type="email"
                  placeholder="jean.dupont@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  placeholder="06 12 34 56 78"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Rôle souhaité</label>
                  <select value={role} onChange={(e) => setRole(e.target.value)} required style={{ fontSize: '13px' }}>
                    <option value="DONATEUR">Donateur</option>
                    <option value="LIVREUR">Livreur</option>
                    <option value="BENEFICIAIRE">Bénéficiaire</option>
                    <option value="BENEVOLE">Bénévole</option>
                    <option value="FOURNISSEUR_STOCKAGE">Fournisseur de Stockage</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Ville d'activité</label>
                  <input
                    type="text"
                    placeholder="Ex: Rabat, Casablanca..."
                    value={ville}
                    onChange={(e) => setVille(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>Mot de passe</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-green" disabled={loading} style={{ width: '100%', padding: '12px' }}>
                {loading ? 'Création...' : 'Créer mon compte'}
              </button>
            </form>
          )}

          <div style={{
            textAlign: 'center',
            marginTop: '22px',
            paddingTop: '20px',
            borderTop: '1px solid var(--bg-soft-gray)',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            fontWeight: '600'
          }}>
            {isLogin ? (
              <p>
                Nouveau sur la plateforme ?{' '}
                <span
                  onClick={() => { setIsLogin(false); setError(''); }}
                  style={{ color: 'var(--bg-dark-green)', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Inscrivez-vous
                </span>
              </p>
            ) : (
              <p>
                Déjà un compte ?{' '}
                <span
                  onClick={() => { setIsLogin(true); setError(''); }}
                  style={{ color: 'var(--bg-dark-green)', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Connectez-vous
                </span>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default LoginPage;
