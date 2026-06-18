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
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      width: '100vw',
      padding: '20px',
      position: 'fixed',
      top: 0,
      left: 0,
      background: 'var(--bg-primary)',
      zIndex: 1000,
      overflowY: 'auto'
    }}>
      <div className="modal" style={{
        display: 'block',
        position: 'relative',
        maxWidth: '460px',
        padding: '30px',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--border-glass)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.06)'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: '900',
            color: 'var(--text-primary)',
            letterSpacing: '-0.8px'
          }}>
            Gestion<span style={{ color: 'var(--accent)' }}>Dons</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginTop: '6px' }}>
            {isLogin ? 'Connectez-vous à votre espace personnel' : 'Créez votre compte en quelques instants'}
          </p>
        </div>

        {error && (
          <div style={{
            padding: '12px 16px',
            backgroundColor: 'var(--red-bg)',
            color: '#d46a6a',
            border: '1px solid rgba(240, 142, 142, 0.2)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            fontWeight: '500',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div style={{
            padding: '12px 16px',
            backgroundColor: 'var(--green-bg)',
            color: '#3ba876',
            border: '1px solid rgba(110, 201, 159, 0.2)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            fontWeight: '500',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>✅</span> {success}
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
                <select value={role} onChange={(e) => setRole(e.target.value)} required>
                  <option value="DONATEUR">Donateur (Faire des dons)</option>
                  <option value="LIVREUR">Livreur (Collecte & livraison)</option>
                  <option value="BENEFICIAIRE">Bénéficiaire (Recevoir)</option>
                  <option value="BENEVOLE">Bénévole (Participer)</option>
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

            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-green" disabled={loading} style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>
          </form>
        )}

        <div style={{
          textAlign: 'center',
          marginTop: '20px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border-glass)',
          fontSize: '13px',
          color: 'var(--text-secondary)'
        }}>
          {isLogin ? (
            <p>
              Pas encore de compte ?{' '}
              <span
                onClick={() => { setIsLogin(false); setError(''); }}
                style={{ color: 'var(--accent)', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Inscrivez-vous
              </span>
            </p>
          ) : (
            <p>
              Déjà inscrit ?{' '}
              <span
                onClick={() => { setIsLogin(true); setError(''); }}
                style={{ color: 'var(--accent)', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Connectez-vous
              </span>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
