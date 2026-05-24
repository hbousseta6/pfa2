import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restaurer la session à partir de localStorage
    const savedUser = localStorage.getItem('pfa_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Erreur lors de la restauration de la session:', e);
        localStorage.removeItem('pfa_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, motDePasse) => {
    try {
      const data = await apiService.post('/auth/login', { email, motDePasse });
      setUser(data);
      localStorage.setItem('pfa_user', JSON.stringify(data));
      return data;
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      // Envoyer la demande d'inscription au backend
      const data = await apiService.post('/auth/register', userData);
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pfa_user');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
}
