# IAMSYS - Système de Gestion de Patrimoine

Projet full-stack avec Laravel (Backend API) et Next.js (Frontend)

## 🚀 Technologies

### Backend
- **Laravel 11** - API REST
- **SQLite** - Base de données
- **PHP 8.2+**

### Frontend
- **Next.js 14** - React Framework
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** - Composants UI

## 📁 Structure

```
Project/
├── project-iamsys-api/    # Laravel Backend API
└── project-iamsys/        # Next.js Frontend
```

## ⚙️ Installation

### Backend (Laravel)

```bash
cd project-iamsys-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

API disponible sur: `http://127.0.0.1:8000`

### Frontend (Next.js)

```bash
cd project-iamsys
npm install
npm run dev
```

App disponible sur: `http://localhost:3000`

## 📊 Modules

- ✅ **Bâtiments** - Gestion des propriétés immobilières
- 🚧 **Terrains** - À venir
- 🚧 **Voitures** - À venir
- 🚧 **Projets** - À venir

## 🔗 API Endpoints

### Bâtiments
- `GET /api/batiments` - Liste tous les bâtiments
- `POST /api/batiments` - Créer un bâtiment
- `GET /api/batiments/{id}` - Détails d'un bâtiment
- `PUT /api/batiments/{id}` - Modifier un bâtiment
- `DELETE /api/batiments/{id}` - Supprimer un bâtiment

## 👥 Auteurs

Développé par l'équipe IAMSYS
