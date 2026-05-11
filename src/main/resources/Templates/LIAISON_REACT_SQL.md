# 🔗 Liaison React ↔ SQL - Guide Complet

Félicitations! Vous avez maintenant une liaison complète entre React et votre base de données SQL.

## ✅ Qu'est-ce qui a été mis en place?

### 1. **Service API Centralisé** (`services/api.js`)
Un fichier unique qui gère TOUS les appels à votre backend:
- ✅ GET (récupérer des données)
- ✅ POST (créer des données)
- ✅ PUT (modifier des données)
- ✅ DELETE (supprimer des données)

### 2. **Pages Connectées à la BD**
- ✅ **BeneficiairesPage** - Récupère, ajoute, supprime des bénéficiaires
- ✅ **DonsPage** - Récupère, ajoute, supprime des dons
- ✅ Prêtes à être utilisées directement!

### 3. **Gestion d'Erreurs**
- Messages d'erreur clairs
- États de chargement
- Validations

## 🚀 Comment Ça Marche?

### Architecture Simplifiée

```
┌─────────────────────────────────────┐
│      React Frontend (Vite)          │  ← Vous êtes ici
│  - Pages React                      │
│  - Composants                       │
│  - Service API                      │
└────────────────┬────────────────────┘
                 │ HTTP Requests
                 ↓
┌─────────────────────────────────────┐
│    Spring Boot Backend (Port 8081)  │
│  - Controllers (@RestController)    │
│  - Repositories (JPA)               │
│  - Services                         │
└────────────────┬────────────────────┘
                 │ SQL Queries
                 ↓
┌─────────────────────────────────────┐
│    MySQL Database                   │
│  - beneficiaires table              │
│  - dons table                       │
│  - autres tables                    │
└─────────────────────────────────────┘
```

## 📝 Exemples d'Utilisation

### Exemple 1: Afficher les Données

```jsx
// Dans un composant
useEffect(() => {
  fetchData()
}, [])

const fetchData = async () => {
  try {
    const beneficiaires = await apiService.get('/beneficiaires')
    setBeneficiaires(beneficiaires)
  } catch (error) {
    setError(error.message)
  }
}
```

### Exemple 2: Créer une Donnée

```jsx
const handleCreate = async () => {
  try {
    await apiService.post('/beneficiaires', {
      nom: 'Hassan',
      prenom: 'Ahmed',
      telephone: '06 12 34 56 78'
    })
    // Recharger la liste
    await fetchData()
  } catch (error) {
    setError(error.message)
  }
}
```

### Exemple 3: Supprimer une Donnée

```jsx
const handleDelete = async (id) => {
  if (!window.confirm('Êtes-vous sûr?')) return

  try {
    await apiService.delete(`/beneficiaires/${id}`)
    // Recharger la liste
    await fetchData()
  } catch (error) {
    setError(error.message)
  }
}
```

## 🔧 Configuration Requise

### ✅ Backend Java (Déjà Configuré)

Assurez-vous que votre backend Java a:

1. **CORS activé** - Permet les requêtes depuis React

Fichier: `src/main/java/com/example/demo/config/CorsConfig.java`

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
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

2. **Contrôleurs REST** - Déjà créés! (/api/beneficiaires, /api/dons, etc)

### ✅ Frontend React (Prêt à l'emploi)

Tout est déjà configuré! Il vous suffit de:

1. Installer les dépendances
   ```bash
   npm install
   ```

2. Lancer React
   ```bash
   npm run dev
   ```

3. Lancer le Backend Java
   ```bash
   mvn spring-boot:run
   ```

## 📊 Flux de Données Complète

### Créer un Bénéficiaire (POST)

```
React Form Input
     ↓
formulaire.nom = 'Hassan'
     ↓
Button onClick → handleCreate()
     ↓
apiService.post('/beneficiaires', { nom: 'Hassan' })
     ↓
fetch('http://localhost:8081/api/beneficiaires', {
  method: 'POST',
  body: JSON.stringify(...)
})
     ↓
BeneficiaireController.create()
     ↓
beneficiaireRepository.save(beneficiaire)
     ↓
INSERT INTO beneficiaires (nom, ...) VALUES ('Hassan', ...)
     ↓
Réponse JSON retournée
     ↓
setForms({ ... })
fetchBeneficiaires()
     ↓
Tableau mis à jour ✅
```

## 🧪 Test Vos API

### Avec Postman:
1. Téléchargez Postman
2. Créez une requête POST
3. URL: `http://localhost:8081/api/beneficiaires`
4. Body (JSON):
   ```json
   {
     "nom": "Hassan",
     "prenom": "Ahmed",
     "telephone": "06 12 34 56 78"
   }
   ```
5. Send

### Avec curl (Terminal):
```bash
curl -X GET http://localhost:8081/api/beneficiaires

curl -X POST http://localhost:8081/api/beneficiaires \
  -H "Content-Type: application/json" \
  -d '{"nom":"Hassan","prenom":"Ahmed"}'
```

## 📋 Endpoints Disponibles

```
GET     /api/beneficiaires              → Tous les bénéficiaires
GET     /api/beneficiaires/{id}         → Un bénéficiaire
POST    /api/beneficiaires              → Créer un bénéficiaire
PUT     /api/beneficiaires/{id}         → Modifier un bénéficiaire
DELETE  /api/beneficiaires/{id}         → Supprimer un bénéficiaire

GET     /api/dons                       → Tous les dons
GET     /api/dons/{id}                  → Un don
POST    /api/dons                       → Créer un don
PUT     /api/dons/{id}                  → Modifier un don
DELETE  /api/dons/{id}                  → Supprimer un don

(Idem pour: livreurs, missions, collectes, donateurs, benevoles)
```

## ❌ Dépannage

### Erreur: "Cannot connect to localhost:8081"
```
→ Le backend Java n'est pas lancé!
→ Lancez: mvn spring-boot:run
```

### Erreur: "CORS policy: No 'Access-Control-Allow-Origin'"
```
→ CORS n'est pas configuré
→ Créez CorsConfig.java (voir au-dessus)
```

### Erreur: "Cannot find module './services/api'"
```
→ Le fichier services/api.js n'existe pas
→ Créez-le dans le dossier services/
```

### Les données ne se mettent pas à jour
```
→ Vérifiez que fetchDons() est appelé après chaque action
→ Vérifiez la console (F12) pour les erreurs
```

### Réponse vide ou "null"
```
→ L'API retourne ApiResponse { data: [...] }
→ Accédez à data.data dans vos requêtes
```

## 💡 Bonnes Pratiques

✅ **À Faire:**
- Toujours utiliser `apiService` pour les appels API
- Gérer les erreurs (try/catch)
- Afficher des messages de chargement
- Valider les entrées utilisateur
- Recharger la liste après créer/modifier/supprimer

❌ **À Éviter:**
- Appeler `fetch` directement (utilisez le service)
- Ignorer les erreurs réseau
- Oublier de recharger après une action
- Stocker les données en dur (dumpData = [...]

## 🎓 Prochaines Étapes

1. ✅ **Connecter les autres pages** - Livreurs, Missions, Collectes, etc
   ```jsx
   // Même pattern que DonsPage et BeneficiairesPage
   import { apiService } from '../services/api'
   useEffect(() => { fetchData() }, [])
   await apiService.get('/livreurs')
   ```

2. ✅ **Ajouter une page de modification** (PUT)
   ```jsx
   const handleUpdate = async (id, data) => {
     await apiService.put(`/beneficiaires/${id}`, data)
   }
   ```

3. ✅ **Ajouter une authentification**
   - Page de login
   - Protéger les routes
   - Stocker le token JWT

4. ✅ **Améliorer l'UI**
   - Modals de confirmation
   - Notifications toast
   - Pagination des listes

5. ✅ **Validation côté client**
   - Email format
   - Téléphone format
   - Champs obligatoires

## 📞 Besoin d'Aide?

Consultez:
- [GUIDE_API_SQL.md](GUIDE_API_SQL.md) - Guide détaillé de l'API
- [GUIDE_REACT.md](GUIDE_REACT.md) - Concepts React
- La console du navigateur (F12) - Messages d'erreur
- Les contrôleurs Java - Structure des endpoints

Vous êtes prêt à utiliser votre application fullstack! 🚀
