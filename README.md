# 🎓 IGATE CRM — Système de gestion des prospects

CRM complet pour l'école IGATE Group (igategroup.ma)  
Stack : **React + Vite** | **Node.js + Express** | **PostgreSQL** | **Prisma** | **Docker**

---

## 🚀 Démarrage rapide (Docker — recommandé)

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé

### Lancer le projet
```bash
# 1. Cloner / extraire le projet
cd igate-crm

# 2. Tout lancer en une commande
docker-compose up --build

# 3. Accéder à l'application
# Frontend : http://localhost:3000
# API      : http://localhost:4000
# DB admin : http://localhost:5555 (optionnel, voir ci-dessous)
```

### Identifiants de demo
| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@igategroup.ma | admin123 |
| Conseiller | conseiller@igategroup.ma | conseiller123 |

---

## 💻 Développement local (sans Docker)

### Backend
```bash
cd backend
npm install

# Créer un fichier .env
echo 'DATABASE_URL="postgresql://igate:igate2026@localhost:5432/igate_crm"' > .env
echo 'JWT_SECRET="igate_super_secret_jwt_2026"' >> .env
echo 'PORT=4000' >> .env

# Lancer PostgreSQL séparément (ou via Docker)
docker run -d --name igate_db -e POSTGRES_USER=igate -e POSTGRES_PASSWORD=igate2026 -e POSTGRES_DB=igate_crm -p 5432:5432 postgres:15-alpine

# Migrations + seed
npm run setup

# Démarrer
npm run dev
```

### Frontend
```bash
cd frontend
npm install

# Créer .env
echo 'VITE_API_URL=http://localhost:4000' > .env

# Démarrer
npm run dev
# → http://localhost:5173
```

---

## 🗂 Structure du projet

```
igate-crm/
├── docker-compose.yml          # Orchestration complète
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── prisma/
│   │   └── schema.prisma       # Modèles BDD
│   └── src/
│       ├── index.js            # Point d'entrée Express
│       ├── middleware/
│       │   └── auth.js         # JWT middleware
│       ├── routes/
│       │   ├── auth.js         # POST /login, GET /me
│       │   ├── prospects.js    # CRUD prospects
│       │   ├── activites.js    # Historique activités
│       │   ├── stats.js        # Dashboard stats
│       │   └── users.js        # Gestion utilisateurs (admin)
│       └── prisma/
│           └── seed.js         # Données de démo
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── vite.config.js
    └── src/
        ├── App.jsx             # Router principal
        ├── services/
        │   └── api.js          # Appels API axios
        ├── hooks/
        │   └── useAuth.jsx     # Contexte authentification
        ├── components/
        │   └── Layout.jsx      # Sidebar + navigation
        └── pages/
            ├── Login.jsx       # Page connexion
            ├── Dashboard.jsx   # KPIs + graphiques
            ├── Prospects.jsx   # Liste + CRUD + détails
            ├── Kanban.jsx      # Drag & drop
            ├── Stats.jsx       # Statistiques avancées
            └── Utilisateurs.jsx # Gestion équipe (admin)
```

---

## 🔌 API Endpoints

### Auth
| Méthode | Route | Description |
|---|---|---|
| POST | /api/auth/login | Connexion |
| GET | /api/auth/me | Profil connecté |

### Prospects
| Méthode | Route | Description |
|---|---|---|
| GET | /api/prospects | Liste (filtres: search, statut, formation) |
| GET | /api/prospects/:id | Détail + activités |
| POST | /api/prospects | Créer |
| PUT | /api/prospects/:id | Modifier |
| PATCH | /api/prospects/:id/statut | Changer statut |
| DELETE | /api/prospects/:id | Supprimer |

### Stats
| Méthode | Route | Description |
|---|---|---|
| GET | /api/stats/dashboard | KPIs + graphiques |

### Intégrations leads
| Méthode | Route | Description |
|---|---|---|
| GET | /api/integrations/meta | Vérification webhook Meta Lead Ads |
| POST | /api/integrations/meta | Réception leads Facebook / Instagram Ads |
| POST | /api/integrations/site | Réception formulaire du site web |
| POST | /api/integrations/tiktok | Réception leads TikTok Lead Gen |

Exemple pour le formulaire du site web :
```js
await fetch("https://votre-domaine.com/api/integrations/site", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-crm-webhook-token": "votre_token_site",
  },
  body: JSON.stringify({
    nom: "Nom complet",
    email: "contact@example.com",
    tel: "0600000000",
    formation: "TS Développement Informatique",
    message: "Je veux plus d'informations",
  }),
});
```

Pour Meta Lead Ads, configurez l'URL de callback :
`https://votre-domaine.com/api/integrations/meta`

Le verify token Meta doit être la valeur de `META_VERIFY_TOKEN`.
Les appels `POST` doivent envoyer le token correspondant dans le header `x-crm-webhook-token` ou dans `?token=...`.
Ajoutez `META_ACCESS_TOKEN` pour que le CRM récupère automatiquement les champs complets d'un lead Meta à partir du `leadgen_id`.

---

## ✨ Fonctionnalités

- 🔐 **Authentification JWT** — Login sécurisé, rôles Admin / Conseiller
- 👥 **Gestion des prospects** — CRUD complet avec panel de détails
- 📋 **Kanban** — Glisser-déposer avec mise à jour en temps réel
- 📊 **Dashboard** — KPIs, graphiques recharts (Pie, Bar, Line)
- 📈 **Statistiques** — Taux d'inscription, tendance mensuelle, sources
- 🗂 **Filtres avancés** — Recherche, statut, formation
- ⚙️ **Gestion utilisateurs** — Création / suppression (Admin only)
- 📱 **Responsive** — Adapté desktop et tablette

---

## 🔧 Variables d'environnement

### Backend (.env)
```
DATABASE_URL=postgresql://igate:igate2026@localhost:5432/igate_crm
JWT_SECRET=change_me_in_production
PORT=4000
NODE_ENV=development
META_VERIFY_TOKEN=change_me_meta_verify_token
META_WEBHOOK_TOKEN=change_me_meta_post_token
META_ACCESS_TOKEN=meta_page_or_system_user_access_token
SITE_FORM_TOKEN=change_me_site_form_token
TIKTOK_WEBHOOK_TOKEN=change_me_tiktok_token
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:4000
```

---

## 🚀 Déploiement VPS (Production)

```bash
# Sur votre VPS (Ubuntu)
git clone <repo>
cd igate-crm

# Modifier les mots de passe dans docker-compose.yml
# Modifier JWT_SECRET

docker-compose up -d --build

# L'app est accessible sur votre IP:3000
# Configurer un reverse proxy Nginx + SSL (Let's Encrypt) pour le domaine
```

---

*Développé pour IGATE Group — igategroup.ma*
