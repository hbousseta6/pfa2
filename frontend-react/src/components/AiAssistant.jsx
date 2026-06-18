import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../services/AuthContext';
import { apiService } from '../services/api';

export default function AiAssistant() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([
    {
      role: 'assistant',
      content: 'Bonjour ! Je suis l\'Assistant IA de GestionDons. Comment puis-je vous aider aujourd\'hui ?'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Faire défiler vers le bas lors de l'ajout d'un message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history, isOpen]);

  if (!user) return null; // L'assistant n'est visible que si l'utilisateur est connecté

  // Suggestions automatiques selon le rôle
  const getSuggestions = (role) => {
    switch (role) {
      case 'ADMINISTRATEUR':
        return [
          'Quels produits expirent dans les 3 prochains jours ?',
          'Quels sont les stocks les plus faibles ?',
          'Générer le rapport complet des stocks (FIFO)',
          'Générer le rapport de performance logistique'
        ];
      case 'LIVREUR':
        return [
          'Optimiser ma tournée du jour',
          'Quel est le meilleur itinéraire de livraison ?'
        ];
      case 'DONATEUR':
        return [
          'Ce don alimentaire peut-il être accepté ?',
          'Quels types de dons sont les plus recherchés ?'
        ];
      default:
        return [
          'Comment fonctionne l\'application ?',
          'Qui contacter en cas de problème ?'
        ];
    }
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || message;
    if (!text.trim()) return;

    // Ajouter le message de l'utilisateur à l'historique local
    const newHistory = [...history, { role: 'user', content: text }];
    setHistory(newHistory);
    setMessage('');
    setLoading(true);

    try {
      // Préparer l'historique au format requis par le backend (sans le message système initial de l'assistant si possible, ou tout envoyer)
      const apiHistory = newHistory.slice(1, -1).map(h => ({
        role: h.role,
        content: h.content
      }));

      const res = await apiService.post('/ai/chat', {
        message: text,
        history: apiHistory,
        page: window.location.pathname
      });

      // Ajouter la réponse de l'IA à l'historique
      setHistory(prev => [...prev, { role: 'assistant', content: res }]);
    } catch (error) {
      console.error('Erreur chat IA:', error);
      setHistory(prev => [
        ...prev,
        { role: 'assistant', content: 'Désolé, j\'ai rencontré un problème pour répondre. Veuillez réessayer plus tard.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Bouton Bulle Flottante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'var(--accent-gradient)',
          border: 'none',
          boxShadow: '0 8px 24px rgba(124, 140, 245, 0.4)',
          cursor: 'pointer',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          transition: 'var(--transition)',
          transform: isOpen ? 'rotate(135deg)' : 'none'
        }}
        title="Assistant IA"
      >
        {isOpen ? '❌' : '✨'}
      </button>

      {/* Panneau de discussion */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '96px',
            right: '24px',
            width: '380px',
            height: '540px',
            borderRadius: 'var(--radius)',
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.1)',
            zIndex: 9998,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: '\'Inter\', sans-serif',
            animation: 'modalIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              background: 'rgba(255, 255, 255, 0.4)',
              borderBottom: '1px solid var(--border-glass)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#6ec99f',
                boxShadow: '0 0 8px #6ec99f'
              }}
            />
            <div>
              <div style={{ fontWeight: '700', fontSize: '14.5px', color: 'var(--text-primary)' }}>
                Assistant IA Intelligent
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)' }}>
                En ligne • Mode intelligent ({user.role})
              </div>
            </div>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              padding: '20px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            {history.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  background: msg.role === 'user' ? 'var(--accent)' : 'rgba(255, 255, 255, 0.9)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                  padding: '11px 16px',
                  borderRadius: msg.role === 'user' ? '16px 16px 0 16px' : '16px 16px 16px 0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  fontSize: '13.5px',
                  lineHeight: '1.45',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border-glass)',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: '11px 16px',
                  borderRadius: '16px 16px 16px 0',
                  border: '1px solid var(--border-glass)',
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <div className="spinner-dots" style={{ display: 'flex', gap: '3px' }}>
                  <span style={{ animation: 'bounceDot 1.4s infinite both' }}>•</span>
                  <span style={{ animation: 'bounceDot 1.4s infinite both', animationDelay: '0.2s' }}>•</span>
                  <span style={{ animation: 'bounceDot 1.4s infinite both', animationDelay: '0.4s' }}>•</span>
                </div>
                L'IA analyse les données...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {history.length === 1 && (
            <div
              style={{
                padding: '0 16px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', paddingLeft: '4px' }}>
                Suggestions rapides
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {getSuggestions(user.role).map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s)}
                    style={{
                      background: 'rgba(255,255,255,0.7)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 12px',
                      fontSize: '12px',
                      color: 'var(--accent)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontWeight: '500',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(124, 140, 245, 0.08)';
                      e.target.style.transform = 'translateX(2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(255,255,255,0.7)';
                      e.target.style.transform = 'none';
                    }}
                  >
                    💡 {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div
            style={{
              padding: '12px 16px 16px',
              borderTop: '1px solid var(--border-glass)',
              background: 'rgba(255, 255, 255, 0.3)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Écrivez votre message à l'IA..."
              disabled={loading}
              style={{
                flex: 1,
                padding: '9px 14px',
                fontSize: '13px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-glass)',
                outline: 'none',
                background: 'white'
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !message.trim()}
              style={{
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                opacity: loading || !message.trim() ? 0.6 : 1,
                transition: 'var(--transition)'
              }}
            >
              ➔
            </button>
          </div>
        </div>
      )}

      {/* Styles inline injectés pour le saut des points du loader */}
      <style>{`
        @keyframes bounceDot {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </>
  );
}
