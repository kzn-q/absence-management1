# 🎓 AbsenceTrack — Système de Gestion des Absences

Application fullstack **Node.js + React** pour la gestion académique des absences.

---

## 🏗️ Architecture

```
absence-management/
├── backend/     → API REST Node.js + Express + MongoDB
└── frontend/    → Interface React + Vite + TailwindCSS
```

---

## ⚡ Installation & Lancement

### Prérequis
- Node.js v18+
- MongoDB (local ou Atlas)

---

### 🔧 Backend

```bash
cd backend

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Modifier MONGO_URI, JWT_SECRET dans .env

# Lancer en développement
npm run dev

# Lancer en production
npm start
```

> API disponible sur: **http://localhost:5000**

---

### 🎨 Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Build production
npm run build

# Prévisualiser le build
npm run preview
```

> Interface disponible sur: **http://localhost:3000**

---

## 📡 API Endpoints

### Auth
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| GET | `/api/auth/me` | Profil connecté |

### Utilisateurs
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/users` | Lister tous les users |
| GET | `/api/users/:id` | Détail d'un user |
| POST | `/api/users` | Créer un user |
| PUT | `/api/users/:id` | Modifier un user |
| DELETE | `/api/users/:id` | Supprimer un user |

### Modules
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/modules` | Lister les modules |
| GET | `/api/modules/:id` | Détail d'un module |
| POST | `/api/modules` | Créer un module |
| PUT | `/api/modules/:id` | Modifier un module |
| DELETE | `/api/modules/:id` | Supprimer un module |

### Absences
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/absences` | Lister les absences |
| GET | `/api/absences/stats` | Statistiques |
| GET | `/api/absences/:id` | Détail d'une absence |
| POST | `/api/absences` | Enregistrer une absence |
| PUT | `/api/absences/:id` | Modifier une absence |
| DELETE | `/api/absences/:id` | Supprimer une absence |
| PATCH | `/api/absences/:id/justifier` | Justifier une absence |

---

## 👥 Rôles

| Rôle | Permissions |
|------|-------------|
| `admin` | Accès complet + statistiques |
| `professeur` | Enregistrer/voir absences de ses modules |
| `etudiant` | Voir ses propres absences |

---

## 🔒 Variables d'environnement (.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/absence_management
JWT_SECRET=change_this_secret
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 📦 Stack Technique

**Backend:** Express.js · Mongoose · JWT · bcryptjs · express-validator

**Frontend:** React 18 · Vite · TailwindCSS · React Query · React Router · Recharts · React Hot Toast · Axios
