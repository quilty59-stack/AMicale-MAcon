# 🚒 Application Amicale des Sapeurs-Pompiers de Mâcon

Application web progressive (PWA) complète pour la gestion d'une amicale de sapeurs-pompiers.

## 🌟 Fonctionnalités

### ✅ Système de rôles
- **Utilisateur** : Consultation et demandes de réservation
- **Membre Bureau** : Validation des réservations + gestion des événements  
- **Administrateur** : Contrôle total de l'application

### 📅 Gestion des événements
- Création/modification/suppression d'événements
- Catégorisation (réunion, formation, cérémonie, social)
- Inscription des participants
- Vue calendrier

### 📦 Réservation de matériel
- Catalogue de matériel disponible
- Système de réservation avec workflow complet :
  - En attente → Validé → En cours → Retourné
- Validation par le bureau
- Historique des réservations
- Gestion des quantités disponibles

### 📢 Communication
- Fil d'actualités
- Publications épinglées
- Gestion par le bureau

### ⚙️ Administration
- Gestion des utilisateurs et rôles
- Gestion complète du matériel (CRUD)
- Statistiques

### 🔔 Fonctionnalités PWA
- Installation sur écran d'accueil
- Fonctionnement hors ligne
- Notifications push
- Responsive (mobile, tablette, desktop)

## 🚀 Installation

### Prérequis
- Node.js 18+ et npm
- Un compte Firebase (gratuit)

### Étape 1 : Cloner le projet
```bash
cd amicale-pompiers-app
```

### Étape 2 : Installer les dépendances
```bash
npm install
```

### Étape 3 : Configuration Firebase

1. Créez un projet sur [Firebase Console](https://console.firebase.google.com/)

2. Activez les services suivants :
   - **Authentication** (Email/Password)
   - **Firestore Database**
   - **Storage** (optionnel pour les images)
   - **Cloud Messaging** (pour les notifications)
   - **Hosting**

3. Récupérez vos identifiants Firebase :
   - Allez dans Paramètres du projet > Général
   - Descendez jusqu'à "Vos applications" 
   - Cliquez sur "Web" (symbole </>)
   - Copiez la configuration

4. Modifiez le fichier `src/services/firebase.js` :
```javascript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet-id",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "123456789",
  appId: "votre-app-id"
};
```

### Étape 4 : Configurer Firestore

1. Dans Firebase Console, allez dans **Firestore Database**
2. Créez les collections suivantes (elles se créeront automatiquement lors de l'utilisation) :
   - `users`
   - `events`
   - `materials`
   - `reservations`
   - `posts`

3. Règles de sécurité Firestore (à copier dans l'onglet "Règles") :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Fonction helper pour vérifier le rôle
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    
    function isAdmin() {
      return getUserData().role == 'admin';
    }
    
    function isBureau() {
      return getUserData().role in ['bureau', 'admin'];
    }
    
    // Users - lecture pour tous authentifiés, écriture admin
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update, delete: if isAdmin();
    }
    
    // Events - lecture pour tous, écriture bureau/admin
    match /events/{eventId} {
      allow read: if request.auth != null;
      allow create, update, delete: if isBureau();
    }
    
    // Materials - lecture pour tous, écriture admin
    match /materials/{materialId} {
      allow read: if request.auth != null;
      allow create, update, delete: if isAdmin();
    }
    
    // Reservations - lecture pour tous, création par tous, modification bureau
    match /reservations/{reservationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if isBureau();
    }
    
    // Posts - lecture pour tous, écriture bureau/admin
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create, update, delete: if isBureau();
    }
  }
}
```

### Étape 5 : Lancer en développement
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 📱 Déploiement sur Firebase Hosting

### 1. Installer Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Se connecter à Firebase
```bash
firebase login
```

### 3. Initialiser Firebase dans le projet
```bash
firebase init
```

Sélectionnez :
- **Hosting** (espace pour sélectionner)
- Choisissez votre projet Firebase
- Build directory: `dist`
- Single-page app: `Yes`
- GitHub deploys: `No` (pour l'instant)

### 4. Construire l'application
```bash
npm run build
```

### 5. Déployer
```bash
firebase deploy
```

Votre application sera accessible sur : `https://votre-projet.web.app`

## 👤 Premier utilisateur Admin

Pour créer le premier administrateur :

1. Créez un compte via l'interface d'inscription
2. Allez dans Firebase Console > Firestore Database
3. Trouvez votre utilisateur dans la collection `users`
4. Modifiez le champ `role` de `user` à `admin`

## 🎨 Personnalisation

### Couleurs
Modifiez les variables CSS dans `src/styles/App.css` :
```css
:root {
  --primary-color: #C00000;   /* Rouge pompiers */
  --secondary-color: #2E5090; /* Bleu */
  --accent-color: #FFD700;    /* Or */
}
```

### Logo
Remplacez les icônes dans `/public` :
- `icon-192.png` (192x192px)
- `icon-512.png` (512x512px)
- `favicon.ico`

## 📧 Configuration des notifications

### Push Notifications (optionnel)
1. Dans Firebase Console > Cloud Messaging
2. Générez une paire de clés
3. Ajoutez le fichier de configuration dans `/public`

### Email (optionnel)
Pour l'envoi d'emails, vous pouvez utiliser :
- **Firebase Cloud Functions** + SendGrid
- **EmailJS** (plus simple)

## 🔧 Structure du projet

```
amicale-pompiers-app/
├── public/              # Fichiers statiques
├── src/
│   ├── components/      # Composants React
│   │   ├── auth/        # Authentification
│   │   ├── events/      # Événements
│   │   ├── materials/   # Matériel
│   │   ├── communication/ # Communication
│   │   ├── admin/       # Administration
│   │   └── common/      # Composants communs
│   ├── pages/           # Pages principales
│   ├── services/        # Services (Firebase, etc.)
│   ├── context/         # Contextes React
│   ├── hooks/           # Hooks personnalisés
│   ├── styles/          # Styles CSS
│   └── utils/           # Utilitaires
├── package.json
├── vite.config.js       # Configuration Vite + PWA
└── README.md
```

## 🐛 Résolution de problèmes

### Erreur "Firebase App not initialized"
→ Vérifiez que la configuration dans `src/services/firebase.js` est correcte

### Erreur de permissions Firestore
→ Vérifiez les règles de sécurité Firestore

### L'application ne se charge pas
→ Vérifiez la console du navigateur (F12)
→ Assurez-vous que les dépendances sont installées : `npm install`

### PWA ne fonctionne pas
→ Les PWA nécessitent HTTPS (fonctionne sur localhost en dev)
→ Utilisez Firebase Hosting qui fournit HTTPS automatiquement

## 📊 Fonctionnalités futures (optionnelles)

- [ ] Upload d'images pour événements
- [ ] Envoi automatique d'emails de confirmation
- [ ] Export PDF des réservations
- [ ] Tableau de bord avec graphiques
- [ ] Module de facturation
- [ ] Intégration calendrier Google
- [ ] Chat/messagerie interne

## 📄 Licence

Ce projet est développé pour l'Amicale des Sapeurs-Pompiers de Mâcon.

## 🆘 Support

Pour toute question ou problème :
1. Consultez la documentation Firebase
2. Vérifiez les logs dans la console du navigateur
3. Contactez le développeur

## 🙏 Remerciements

Application développée avec :
- React 18
- Firebase
- Vite
- React Router
- React Toastify
- React Icons
- date-fns

---

**Fait avec ❤️ pour l'Amicale des Sapeurs-Pompiers de Mâcon 🚒**
