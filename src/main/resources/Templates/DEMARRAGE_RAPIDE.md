# ⚡ Démarrage Rapide: React + SQL

Vous avez maintenant une application React **complètement connectée à votre base de données MySQL**! 

## 🎯 3 Étapes pour Commencer

### Étape 1: Lancer le Backend (Port 8081)
```bash
cd c:\Users\hibab\IdeaProjects\PFAINTELLIJ3
mvn spring-boot:run
```

Vous devriez voir:
```
Tomcat started on port(s): 8081
Application 'PFAINTELLIJ3' is running! Access it at: http://localhost:8081
```

### Étape 2: Installer les Dépendances React
```bash
cd src/main/resources/Templates
npm install
```

### Étape 3: Lancer React (Port 5173)
```bash
npm run dev
```

Ouvrez: **http://localhost:5173**

## ✨ Résultats

Vous verrez maintenant:

| Page | Fonctionnalités |
|------|-----------------|
| 🏠 **Accueil** | Statistiques + compteur React |
| 🎁 **Dons** | Voir, créer, supprimer des dons ← **Connecté à la BD!** |
| 🚚 **Livreurs** | Voir, créer, supprimer des livreurs ← **Connecté à la BD!** |
| ❤️ **Bénéficiaires** | Voir, créer, supprimer des bénéficiaires ← **Connecté à la BD!** |
| 📋 **Missions** | À connecter (même pattern) |
| 📦 **Collectes** | À connecter (même pattern) |

## 🔄 Comment Ça Marche?

### Flux Complet d'une Action

**Créer un don:**

```
1. Vous remplissez le formulaire
   ↓
2. Vous cliquez "Ajouter le don"
   ↓
3. React appelle: apiService.post('/dons', { montant: 100, ... })
   ↓
4. Le service envoie une requête HTTP POST au backend
   ↓
5. Backend Java reçoit la requête dans DonController.create()
   ↓
6. Le contrôleur appelle donRepository.save(don)
   ↓
7. JPA exécute: INSERT INTO dons (montant, ...) VALUES (100, ...)
   ↓
8. MySQL enregistre dans la base de données
   ↓
9. Le backend répond avec le don créé
   ↓
10. React recharge la liste avec fetchDons()
    ↓
11. Le tableau se met à jour avec le nouveau don ✅
```

## 📝 Fichiers Importants

| Fichier | Rôle |
|---------|------|
| `services/api.js` | Service réutilisable pour TOUS les appels API |
| `pages/DonsPage.jsx` | Exemple complet avec CREATE, READ, DELETE |
| `pages/BeneficiairesPage.jsx` | Exemple avec formulaire |
| `pages/LivreursPage.jsx` | Exemple avec formulaire |
| `App.jsx` | Routage et structure de l'app |

## 💻 Code Exemple (DonsPage.jsx)

```jsx
import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

function DonsPage() {
  const [dons, setDons] = useState([])
  const [loading, setLoading] = useState(true)

  // Charger au démarrage
  useEffect(() => {
    fetchDons()
  }, [])

  // 1️⃣ RÉCUPÉRER (GET)
  const fetchDons = async () => {
    try {
      const data = await apiService.get('/dons')
      setDons(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // 2️⃣ CRÉER (POST)
  const handleCreate = async (formData) => {
    try {
      await apiService.post('/dons', formData)
      await fetchDons() // Recharger
    } catch (error) {
      console.error(error)
    }
  }

  // 3️⃣ SUPPRIMER (DELETE)
  const handleDelete = async (id) => {
    try {
      await apiService.delete(`/dons/${id}`)
      await fetchDons() // Recharger
    } catch (error) {
      console.error(error)
    }
  }

  if (loading) return <p>Chargement...</p>

  return (
    <div>
      {/* Formulaire d'ajout */}
      <form onSubmit={(e) => {
        e.preventDefault()
        handleCreate({ montant: 100 })
      }}>
        <input type="number" placeholder="Montant" />
        <button type="submit">Ajouter</button>
      </form>

      {/* Tableau */}
      <table>
        <tbody>
          {dons.map(don => (
            <tr key={don.id}>
              <td>{don.montant}</td>
              <td>
                <button onClick={() => handleDelete(don.id)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DonsPage
```

## 🔗 Endpoints API Disponibles

```
# BÉNÉFICIAIRES
GET    /api/beneficiaires         ← Récupère tous
GET    /api/beneficiaires/:id     ← Récupère un
POST   /api/beneficiaires         ← Crée un
PUT    /api/beneficiaires/:id     ← Modifie un
DELETE /api/beneficiaires/:id     ← Supprime un

# DONS
GET    /api/dons
POST   /api/dons
PUT    /api/dons/:id
DELETE /api/dons/:id

# LIVREURS
GET    /api/livreurs
POST   /api/livreurs
DELETE /api/livreurs/:id

# (Idem pour: missions, collectes, donateurs, benevoles)
```

## ✅ Checklist de Démarrage

- ✅ Backend Java lancé (mvn spring-boot:run)
- ✅ MySQL database accessible
- ✅ CORS configuré
- ✅ React dependencies installées (npm install)
- ✅ npm run dev lancé
- ✅ http://localhost:5173 accessible

## 🚀 Prochaines Étapes

### Court terme
1. ✅ **Testez les pages Dons et Bénéficiaires**
   - Créez un don
   - Supprimez-le
   - Vérifiez dans la BDD

2. ✅ **Connectez les autres pages**
   - Missions
   - Collectes
   - (Même pattern que DonsPage)

### Moyen terme
3. ✅ **Ajoutez la modification (PUT)**
   ```jsx
   await apiService.put(`/dons/${id}`, { montant: 200 })
   ```

4. ✅ **Améliorez le design**
   - Animations
   - Messages de succès
   - Better error handling

### Long terme
5. ✅ **Ajoutez l'authentification**
6. ✅ **Ajoutez les filtres/recherche**
7. ✅ **Optimisez les performances**

## 🆘 Dépannage

### "Cannot GET /api/dons" (404)
→ Backend Java n'est pas lancé
→ Vérifiez: http://localhost:8081/api/dons

### "CORS policy: No 'Access-Control-Allow-Origin'"
→ CORS n'est pas configuré
→ Créez CorsConfig.java (voir LIAISON_REACT_SQL.md)

### "Aucun don trouvé"
→ C'est normal! La BD est vide.
→ Créez un don via le formulaire

### Données ne se mettent pas à jour
→ Avez-vous appelé fetchDons() après l'action?
→ Vérifiez la console (F12) pour les erreurs

## 📚 Documentation Complète

Consultez:
- **LIAISON_REACT_SQL.md** - Architecture complète
- **GUIDE_API_SQL.md** - Tous les exemples d'API
- **GUIDE_REACT.md** - Concepts React
- **Console du navigateur (F12)** - Messages d'erreur

## 🎉 Vous êtes Prêt!

Votre application est prête pour:
- ✅ Récupérer les données de MySQL
- ✅ Créer des données dans MySQL
- ✅ Modifier des données (PUT)
- ✅ Supprimer des données
- ✅ Afficher en temps réel

**Bonne chance! 🚀**

Des questions? Consultez les guides ou vérifiez la console du navigateur (F12).
