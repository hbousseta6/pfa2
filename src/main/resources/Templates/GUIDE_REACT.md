# 📚 Guide React pour Débutante

Bienvenue! Vous avez maintenant un projet React bien structuré. Voici comment l'utiliser.

## 📁 Structure du Projet

```
Templates/
├── components/          # Composants réutilisables
│   ├── Navigation.jsx   # Barre de navigation
│   └── InfoCard.jsx     # Composant de carte info
├── pages/              # Pages principales
│   ├── Dashboard.jsx
│   ├── DonsPage.jsx
│   ├── LivreursPage.jsx
│   ├── MissionsPage.jsx
│   ├── CollectesPage.jsx
│   └── BeneficiairesPage.jsx
├── App.jsx             # App principale avec routage
├── main.jsx            # Point d'entrée
├── index.html          # HTML principal
├── style.css           # Styles global
├── vite.config.js      # Configuration Vite
└── package.json        # Dépendances
```

## 🚀 Premiers Pas

### 1. Installer les dépendances
```bash
cd src/main/resources/Templates
npm install
```

### 2. Lancer le serveur de développement
```bash
npm run dev
```

Cela ouvrira une page à http://localhost:5173

## 📖 Concepts React Importants

### 1. **Composants** (Components)
Un composant est une fonction qui retourne du JSX (HTML en JavaScript).

```jsx
function MaPage() {
  return <h1>Bonjour!</h1>
}

export default MaPage
```

### 2. **État** (State)
L'état permet de mémoriser des données qui changent.

```jsx
import { useState } from 'react'

function Compteur() {
  const [count, setCount] = useState(0)
  
  return (
    <div>
      <p>Nombre: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Augmenter
      </button>
    </div>
  )
}
```

### 3. **Props** (Propriétés)
Les props permettent de passer des données à un composant.

```jsx
function Salutation({ nom }) {
  return <h1>Bonjour {nom}!</h1>
}

// Utilisation
<Salutation nom="Marie" />
```

### 4. **Routage**
React Router permet de naviguer entre les pages.

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </BrowserRouter>
  )
}
```

## 💡 Conseils pour Progresser

### 1. Créer une Nouvelle Page
1. Créez un fichier dans `pages/` par exemple `NouvellePagePage.jsx`
2. Écrivez le composant
3. Importez-le dans `App.jsx`
4. Ajoutez une route

```jsx
// pages/NouvellePagePage.jsx
function NouvellePagePage() {
  return <div className="page"><h1>Ma nouvelle page</h1></div>
}
export default NouvellePagePage
```

```jsx
// App.jsx
import NouvellePagePage from './pages/NouvellePagePage'

// Dans <Routes>
<Route path="/nouvelle" element={<NouvellePagePage />} />
```

### 2. Créer un Composant Réutilisable
Mettez-le dans `components/`.

```jsx
// components/Bouton.jsx
function Bouton({ texte, onClick, couleur = 'green' }) {
  return (
    <button 
      className={`btn btn-${couleur}`}
      onClick={onClick}
    >
      {texte}
    </button>
  )
}
export default Bouton
```

### 3. Appeler une API Backend (Java)
```jsx
import { useState, useEffect } from 'react'

function MaPage() {
  const [data, setData] = useState([])

  useEffect(() => {
    // Appel au backend Java
    fetch('http://localhost:8081/api/dons')
      .then(res => res.json())
      .then(data => setData(data))
  }, [])

  return (
    <ul>
      {data.map(item => <li key={item.id}>{item.nom}</li>)}
    </ul>
  )
}
```

## 🎨 Personnaliser les Styles

Le CSS utilise des classes comme:
- `.page` - Container principal
- `.card` - Carte blanche
- `.btn` - Bouton
- `.stat` - Stat box

Modifiez `style.css` pour changer l'apparence globale.

## 🐛 Dépannage

### Les changements ne s'appliquent pas?
- Redémarrez le serveur (Ctrl+C puis `npm run dev`)
- Videz le cache du navigateur (Ctrl+Shift+Delete)

### Erreur "Cannot find module"?
- Vérifiez les chemins d'import
- Vérifiez que le fichier existe
- Vérifiez l'extension `.jsx`

## 📚 Ressources Utiles

- [Documentation React](https://react.dev)
- [Documentation React Router](https://reactrouter.com)
- [Guide Vite](https://vitejs.dev)

## ✅ Exercices à Faire

1. **Créer une page "À Propos"**
2. **Ajouter un formulaire pour ajouter des livreurs**
3. **Créer un composant "Tableau" réutilisable**
4. **Connecter votre backend Java pour charger les vraies données**
5. **Ajouter une page de "Connexion"**

Bonne chance! 💪
