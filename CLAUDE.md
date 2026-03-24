# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack application with an Angular 19 frontend and Flask + MySQL backend.

- `frontend/` — Angular standalone SPA
- `backend/` — Flask REST API with JWT auth and SQLAlchemy/MySQL

---

## Commands

### Frontend (run from `frontend/`)

```sh
npm start          # Dev server at localhost:4200
npm run build      # Production build → dist/angular-template-starter
npm run watch      # Build in watch mode
npm test           # Run unit tests (Karma)
```

To run a single test file:

```sh
npx ng test --include='**/auth.guard.spec.ts'
```

### Backend (run from `backend/`)

```sh
# Activate venv first:
source venv/Scripts/activate       # Windows Git Bash
.\venv\Scripts\activate            # Windows PowerShell

flask run                          # Dev server at localhost:5000
```

## Architecture

### Frontend

**UI stack:** Tailwind CSS v4 + DaisyUI v5, FontAwesome icons, ngx-translate (translation files in `public/i18n/[lang].json`)

**Initialization race condition guard:** `AuthenticationService` has a `hasInitialized` flag to prevent guards from running before the initial token validation completes.

### Backend

**Auth:** JWT stored in HTTP-only cookies. CSRF protection enabled. Token expires after 1 day. CORS allows credentials from the Angular dev server.
