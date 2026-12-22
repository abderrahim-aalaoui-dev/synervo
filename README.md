# SYNERVO - Business Management Platform

**Live demo:** https://abderrahim-aalaoui-dev.github.io/synervo/

> The online demo runs the React frontend with a simulated API that stores data in your browser (nothing is sent to a server). The real Laravel REST API is in the `backend` folder and can be run locally (see below).

A full-stack web application to manage companies, projects, tasks and employees, built with a React frontend and a Laravel REST API.

## Features

- Full CRUD (create, read, update, delete) for **Companies**, **Projects**, **Tasks** and **Employees**
- REST API built with Laravel, with server-side validation
- Relational data model: Company -> Projects -> Tasks
- Search and status filters on every page
- Dashboard with live statistics computed from the data
- Settings page with light/dark theme and interface density preferences
- Database seeder with demo data

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Lucide icons, CSS |
| Backend | Laravel 12 (REST API), Eloquent ORM, migrations, seeders |
| Database | MySQL / SQLite |
| Deployment | GitHub Pages (frontend demo) |

## Screenshots

| Companies | Projects |
|---|---|
| ![Companies](screenshots/companies.png) | ![Projects](screenshots/projects.png) |

| Tasks | Employees |
|---|---|
| ![Tasks](screenshots/tasks.png) | ![Employees](screenshots/employees.png) |

## Project structure

```
SYNERVO/
├── backend/    # Laravel API (models, migrations, controllers, routes)
└── frontend/   # React app (pages, components, layouts)
```

## API endpoints

| Resource | Endpoint |
|---|---|
| Companies | `/api/companies` |
| Projects | `/api/projects` |
| Tasks | `/api/tasks` |
| Employees | `/api/employees` |

Each resource supports `GET`, `POST`, `PUT/PATCH` and `DELETE`.

## Run locally

### Requirements

- PHP 8.2+ and Composer
- Node.js 18+ and npm

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

The API runs on `http://127.0.0.1:8000/api`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and talks to the Laravel API.

## Roadmap

- User authentication (login / registration)
- Role-based access
- Dashboard charts
- Hosted backend

## Author

**Abderrahim Aalaoui**
