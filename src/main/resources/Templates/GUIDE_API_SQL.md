# 🔗 Guide: Connecter React à SQL via API REST

Votre backend Java expose des API REST que votre React peut appeler pour accéder à la base de données.

## 📊 Architecture

```
React (Frontend)
      ↓ (HTTP Requests)
API REST Java (Backend)
      ↓ (SQL)
MySQL Database
```

## 🚀 Endpoints Disponibles

### Bénéficiaires
```
GET    /api/beneficiaires          → Récupère tous les bénéficiaires
GET    /api/beneficiaires/{id}     → Récupère un bénéficiaire
POST   /api/beneficiaires          → Crée un bénéficiaire
PUT    /api/beneficiaires/{id}     → Modifie un bénéficiaire
DELETE /api/beneficiaires/{id}     → Supprime un bénéficiaire
```

### Dons
```
GET    /api/dons                    → Récupère tous les dons
GET    /api/dons/{id}               → Récupère un don
POST   /api/dons                    → Crée un don
PUT    /api/dons/{id}               → Modifie un don
DELETE /api/dons/{id}               → Supprime un don
```

### Autres Ressources
```
/api/livreurs
/api/missions
/api/collectes
/api/donateurs
/api/benevoles
```

## 💻 Exemple 1: Récupérer les Données (GET)

```jsx
import { useState, useEffect } from 'react'

function BeneficiairesPage() {
  const [beneficiaires, setBeneficiaires] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Appel API quand la page charge
  useEffect(() => {
    fetch('http://localhost:8081/api/beneficiaires')
      .then(response => {
        if (!response.ok) throw new Error('Erreur réseau')
        return response.json()
      })
      .then(data => {
        // Les données viennent de SQL maintenant!
        setBeneficiaires(data.data) // data.data car ApiResponse
        setLoading(false)
      })
      .catch(error => {
        setError(error.message)
        setLoading(false)
      })
  }, []) // [] = appel une fois au chargement

  if (loading) return <div className="page"><p>Chargement...</p></div>
  if (error) return <div className="page"><p>Erreur: {error}</p></div>

  return (
    <div className="page">
      <h1>Bénéficiaires</h1>
      <table>
        <tbody>
          {beneficiaires.map(benef => (
            <tr key={benef.id}>
              <td>{benef.nom}</td>
              <td>{benef.prenom}</td>
              <td>{benef.telephone}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default BeneficiairesPage
```

## 💾 Exemple 2: Créer des Données (POST)

```jsx
import { useState } from 'react'

function CreerBeneficiaire() {
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('http://localhost:8081/api/beneficiaires', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nom, prenom, telephone })
      })

      const data = await response.json()

      if (response.ok) {
        setMessage('✅ Bénéficiaire créé!')
        // Vider le formulaire
        setNom('')
        setPrenom('')
        setTelephone('')
      } else {
        setMessage('❌ Erreur: ' + data.message)
      }
    } catch (error) {
      setMessage('❌ Erreur réseau: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="text" 
        placeholder="Nom"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
        required
      />
      <input 
        type="text" 
        placeholder="Prénom"
        value={prenom}
        onChange={(e) => setPrenom(e.target.value)}
        required
      />
      <input 
        type="tel" 
        placeholder="Téléphone"
        value={telephone}
        onChange={(e) => setTelephone(e.target.value)}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Création...' : 'Créer'}
      </button>
      {message && <p>{message}</p>}
    </form>
  )
}

export default CreerBeneficiaire
```

## ✏️ Exemple 3: Modifier des Données (PUT)

```jsx
const handleUpdate = async (id, updatedData) => {
  try {
    const response = await fetch(`http://localhost:8081/api/beneficiaires/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedData)
    })

    const data = await response.json()

    if (response.ok) {
      console.log('✅ Mis à jour:', data.data)
      // Actualiser la liste
      fetchBeneficiaires()
    } else {
      console.error('❌ Erreur:', data.message)
    }
  } catch (error) {
    console.error('❌ Erreur réseau:', error)
  }
}
```

## 🗑️ Exemple 4: Supprimer des Données (DELETE)

```jsx
const handleDelete = async (id) => {
  if (!window.confirm('Êtes-vous sûr?')) return

  try {
    const response = await fetch(`http://localhost:8081/api/beneficiaires/${id}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      console.log('✅ Supprimé')
      // Actualiser la liste
      fetchBeneficiaires()
    } else {
      console.error('❌ Erreur:', response.status)
    }
  } catch (error) {
    console.error('❌ Erreur réseau:', error)
  }
}
```

## 🛠️ Créer un Service Réutilisable

Créez `services/api.js`:

```jsx
// URL de base du backend
const API_URL = 'http://localhost:8081/api'

// Fonctions réutilisables
export const apiService = {
  // GET
  get: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`)
    if (!response.ok) throw new Error('Erreur API')
    const data = await response.json()
    return data.data // Retourne juste les données
  },

  // POST
  post: async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    return data.data
  },

  // PUT
  put: async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    return data.data
  },

  // DELETE
  delete: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Erreur suppression')
    return response.ok
  }
}
```

### Utilisation:
```jsx
import { apiService } from '../services/api'

// Récupérer
const beneficiaires = await apiService.get('/beneficiaires')

// Créer
await apiService.post('/beneficiaires', { nom: 'Hassan' })

// Modifier
await apiService.put('/beneficiaires/1', { nom: 'Ahmed' })

// Supprimer
await apiService.delete('/beneficiaires/1')
```

## ⚙️ Configuration CORS

Votre backend Java doit autoriser les requêtes depuis React. Ajoutez ceci à un fichier `config/CorsConfig.java`:

```java
package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173") // URL de Vite
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

## 🧪 Tester vos API

### Avec curl (terminal):
```bash
# GET
curl http://localhost:8081/api/beneficiaires

# POST
curl -X POST http://localhost:8081/api/beneficiaires \
  -H "Content-Type: application/json" \
  -d '{"nom":"Hassan", "prenom":"Ahmed"}'
```

### Avec Postman:
1. Créez une nouvelle requête
2. URL: `http://localhost:8081/api/beneficiaires`
3. Method: GET
4. Send

## 🔍 Dépannage

### Erreur: "CORS policy: No 'Access-Control-Allow-Origin'"
→ Ajoutez la configuration CORS

### Erreur: "Cannot connect to localhost:8081"
→ Assurez-vous que le backend Java est lancé: `mvn spring-boot:run`

### Erreur: "404 Not Found"
→ Vérifiez que l'endpoint existe dans votre contrôleur

### Erreur: "Cannot find key 'data' in response"
→ Vérifiez la structure de la réponse avec F12 (Network tab)

## 📋 Checklist

- ✅ Backend Java en cours d'exécution (port 8081)
- ✅ CORS configuré
- ✅ API endpoints disponibles
- ✅ React fetch appelle les bonnes URLs
- ✅ Gestion des erreurs et loading states
- ✅ Service API créé (optionnel mais recommandé)

Bonne chance! 🚀
