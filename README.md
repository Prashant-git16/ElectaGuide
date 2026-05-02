# ============================================================
# ElectaGuide — Complete Hackathon README
# ============================================================

```
███████╗██╗     ███████╗ ██████╗████████╗ █████╗      ██████╗ ██╗   ██╗██╗██████╗ ███████╗
██╔════╝██║     ██╔════╝██╔════╝╚══██╔══╝██╔══██╗    ██╔════╝ ██║   ██║██║██╔══██╗██╔════╝
█████╗  ██║     █████╗  ██║        ██║   ███████║    ██║  ███╗██║   ██║██║██║  ██║█████╗  
██╔══╝  ██║     ██╔══╝  ██║        ██║   ██╔══██║    ██║   ██║██║   ██║██║██║  ██║██╔══╝  
███████╗███████╗███████╗╚██████╗   ██║   ██║  ██║    ╚██████╔╝╚██████╔╝██║██████╔╝███████╗
╚══════╝╚══════╝╚══════╝ ╚═════╝   ╚═╝   ╚═╝  ╚═╝     ╚═════╝  ╚═════╝ ╚═╝╚═════╝ ╚══════╝
```

> **Your AI-powered, non-partisan Election Process Education Assistant**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://mongodb.com/atlas)
[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini%201.5%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE)
[![Hack2Skill](https://img.shields.io/badge/Hackathon-Hack2Skill%20International-FF6B35?style=flat)](https://hack2skill.com)

---

## 🗳️ What is ElectaGuide?

**ElectaGuide** is a production-ready civic education platform that helps citizens worldwide:

- 🤖 Ask AI-powered questions about elections and civic processes (Google Gemini)
- 📅 Visualize election timelines for any country
- 🗺️ Find nearby polling stations on an interactive map
- 📋 Generate personalized voter checklists
- 📅 Add election dates to Google Calendar
- 🔐 Sign in securely with Google OAuth 2.0
- 🌍 Access information in 5 languages

Built for the **Hack2Skill International Hackathon**, demonstrating deep integration of **5 Google Cloud services** in a single civic impact application.

---

## ✨ Features

| Feature | Description | Service |
|---------|-------------|---------|
| 🤖 **AI Chat** | Non-partisan civic Q&A with conversation memory | Google Gemini 1.5 Flash |
| 📅 **Election Timelines** | Interactive phase-by-phase election timelines for 20+ countries | Gemini AI |
| 📋 **Voting Checklist** | Personalized step-by-step voter preparation guide | — |
| 🗺️ **Polling Finder** | Map + list view of nearby stations with turn-by-turn directions | Maps + Places API |
| 📅 **Calendar Sync** | Add election dates & registration deadlines to Google Calendar | Calendar API v3 |
| 🔐 **Google Sign-In** | Secure OAuth 2.0 single sign-on | Google Identity Services |
| 📊 **Analytics** | GDPR-aware engagement tracking | Google Analytics 4 |
| 🌙 **Dark Mode** | System-preference aware with manual override | — |
| ♿ **Accessibility** | WCAG 2.1 AA: keyboard nav, ARIA, reduced motion | — |
| 🌍 **Multilingual** | EN, ES, FR, HI, AR support | — |
| 🔒 **JWT Auth** | Secure stateless auth with refresh token rotation | — |
| 👑 **Admin Panel** | User management, dashboard stats, role control | — |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CLIENT (React 18 + Vite)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │  Chat UI │ │ Timeline │ │  Maps    │ │Calendar  │ │  Admin   │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ │
│       │            │            │            │            │         │
│  ┌────▼────────────▼────────────▼────────────▼────────────▼──────┐ │
│  │           Zustand Store + TanStack Query + Axios               │ │
│  └─────────────────────────────┬──────────────────────────────────┘ │
└────────────────────────────────│────────────────────────────────────┘
                                 │ HTTPS / REST API
┌────────────────────────────────▼────────────────────────────────────┐
│                    SERVER (Express.js + Node.js)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │/api/auth │ │/api/chat │ │/api/      │ │/api/user │ │/api/     │ │
│  │          │ │          │ │elections  │ │          │ │admin     │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ │
│       │            │            │            │            │         │
│  ┌────▼────────────▼────────────▼────────────▼────────────▼──────┐ │
│  │  Passport JWT | Helmet | CORS | Rate Limiter | Morgan | Winston │ │
│  └─────────────────────────────┬──────────────────────────────────┘ │
└────────────────────────────────│────────────────────────────────────┘
                                 │
           ┌─────────────────────▼─────────────────────┐
           │           Google Cloud Platform             │
           │  ┌──────────┐ ┌──────────┐ ┌────────────┐ │
           │  │  Gemini  │ │  Maps /  │ │  Calendar  │ │
           │  │ 1.5 Flash│ │  Places  │ │  API v3    │ │
           │  └──────────┘ └──────────┘ └────────────┘ │
           │  ┌──────────┐ ┌──────────┐                │
           │  │  OAuth   │ │   GA4    │                │
           │  │   GIS    │ │Analytics │                │
           │  └──────────┘ └──────────┘                │
           └───────────────────────────────────────────┘
                                 │
           ┌─────────────────────▼─────────────────────┐
           │           MongoDB Atlas (Database)          │
           └───────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React + Vite | 18.x / 5.x |
| **Routing** | React Router DOM | v6 |
| **State** | Zustand + TanStack Query | 4.x / 5.x |
| **Styling** | Tailwind CSS | v3 |
| **Animations** | Framer Motion | v11 |
| **Maps** | React Leaflet | v4 |
| **Charts** | Recharts | v2 |
| **UI Components** | Radix UI | latest |
| **Backend** | Node.js + Express.js | 18+ / 4.x |
| **Database** | MongoDB + Mongoose | Atlas / 8.x |
| **Auth** | Passport.js (JWT + Google OAuth) | v0.7 |
| **AI** | Google Gemini 1.5 Flash | @google/generative-ai |
| **Logging** | Winston + Morgan | v3 / v1 |
| **Security** | Helmet + express-rate-limit | v7 |
| **Testing** | Jest + Supertest | v29 / v7 |

---

## 📋 Prerequisites

- **Node.js** ≥ 18.0.0 ([download](https://nodejs.org))
- **npm** ≥ 9.0.0 (comes with Node.js)
- **MongoDB Atlas** account ([free tier](https://www.mongodb.com/atlas))
- **Google Cloud Project** with APIs enabled (see below)
- **Git** ([download](https://git-scm.com))

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/electaguide.git
cd electaguide
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and fill in your API keys and MongoDB URI
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
cp .env.example .env
# Edit .env and fill in your VITE_ variables
```

### 4. Environment Configuration

**Backend `.env`** (required keys):
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/electaguide
JWT_SECRET=minimum_32_character_random_string_here
REFRESH_TOKEN_SECRET=another_32_character_random_string
GOOGLE_GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_oauth_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_oauth_client_secret
```

**Frontend `.env`** (required keys):
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_oauth_client_id.apps.googleusercontent.com
VITE_GOOGLE_MAPS_API_KEY=your_maps_api_key
```

### 5. Run the Application

Open **two terminal windows**:

```bash
# Terminal 1 — Backend API
cd backend
npm run dev
# → Server running on http://localhost:5000
# → Health check: http://localhost:5000/api/health
```

```bash
# Terminal 2 — Frontend
cd frontend
npm run dev
# → App running on http://localhost:5173
```

---

## ☁️ Google Cloud Setup

### Step 1: Create a Google Cloud Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click **New Project** → name it `ElectaGuide`
3. Note your **Project ID**

### Step 2: Enable APIs

Navigate to **APIs & Services → Library** and enable:

| API | Required For |
|-----|-------------|
| **Generative Language API** | Gemini AI Chat |
| **Maps JavaScript API** | Polling Station Map |
| **Places API** | Polling Station Search |
| **Geocoding API** | Address → Coordinates |
| **Google Calendar API** | Add Events to Calendar |

### Step 3: Create API Key

**APIs & Services → Credentials → Create Credentials → API Key**
- Restrict by **HTTP referrers**: `http://localhost:5173`, `https://yourdomain.com`

### Step 4: Create OAuth 2.0 Client ID

**APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**
- Application type: **Web application**
- Authorized JavaScript origins: `http://localhost:5173`
- Authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`

### Step 5: Configure OAuth Consent Screen

**APIs & Services → OAuth consent screen**
- User type: **External**
- Scopes: `email`, `profile`, `https://www.googleapis.com/auth/calendar.events`
- Add test users for development

### Step 6: Google Analytics 4

1. Go to [analytics.google.com](https://analytics.google.com)
2. **Create property** → Web → note your **Measurement ID** (`G-XXXXXXXXXX`)
3. Add to `frontend/.env` as `VITE_GA4_MEASUREMENT_ID`

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register with email + password |
| POST | `/api/auth/login` | — | Login, returns JWT |
| POST | `/api/auth/refresh` | Cookie | Rotate refresh token |
| POST | `/api/auth/logout` | JWT | Invalidate tokens |
| GET  | `/api/auth/google` | — | Initiate Google OAuth |
| GET  | `/api/auth/google/callback` | — | OAuth callback |
| GET  | `/api/auth/me` | JWT | Get current user |

### User
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/api/user/profile` | JWT | Get profile |
| PATCH  | `/api/user/profile` | JWT | Update profile |
| PATCH  | `/api/user/preferences` | JWT | Update preferences |
| DELETE | `/api/user/account` | JWT | Deactivate account |

### Elections
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/elections` | Optional | List elections (filterable) |
| GET  | `/api/elections/countries` | — | Supported countries |
| GET  | `/api/elections/timeline/:country` | — | Election timeline |
| GET  | `/api/elections/:id` | Optional | Election details |
| POST | `/api/elections/:id/bookmark` | JWT | Bookmark election |

### Chat (AI)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST   | `/api/chat/message` | Optional | Send message to Gemini |
| GET    | `/api/chat/history` | JWT | Get conversation history |
| DELETE | `/api/chat/history` | JWT | Clear history |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/api/admin/dashboard` | Admin | Usage statistics |
| GET    | `/api/admin/users` | Admin | Paginated user list |
| PATCH  | `/api/admin/users/:id` | Admin | Update user role/status |
| DELETE | `/api/admin/users/:id` | Admin | Hard delete user |

### System
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/api/health` | — | Health check + DB status |

---

## 📁 Folder Structure

```
electaguide/
├── backend/
│   ├── data/
│   │   └── electionsData.js        Static elections + timelines
│   ├── logs/                       Auto-created log files
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── adminController.js  Admin dashboard & user mgmt
│   │   │   ├── authController.js   Register / login / OAuth
│   │   │   ├── chatController.js   Gemini AI integration
│   │   │   ├── electionsController.js  Elections data
│   │   │   └── userController.js   Profile & preferences
│   │   ├── middleware/
│   │   │   ├── auth.js             JWT guard + role check
│   │   │   ├── errorHandler.js     Global error handler
│   │   │   ├── passport.js         JWT + Google OAuth strategies
│   │   │   └── validate.js         express-validator middleware
│   │   ├── models/
│   │   │   └── User.js             Mongoose user schema
│   │   ├── routes/
│   │   │   ├── admin.js
│   │   │   ├── auth.js
│   │   │   ├── chat.js
│   │   │   ├── elections.js
│   │   │   └── user.js
│   │   └── services/
│   │       └── logger.js           Winston logger
│   ├── .env.example
│   ├── package.json
│   └── server.js                   Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/             Reusable UI components
│   │   ├── pages/                  Route-level page components
│   │   ├── services/               API service functions
│   │   ├── styles/                 Global CSS / Tailwind config
│   │   └── utils/                  Helper functions
│   ├── index.html
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 📸 Screenshots

> _Screenshots will be added after frontend is deployed._

| Home / Chat | Timeline | Map | Admin |
|-------------|----------|-----|-------|
| _Coming soon_ | _Coming soon_ | _Coming soon_ | _Coming soon_ |

---

## 🔒 Security Considerations

| Concern | Mitigation |
|---------|-----------|
| **API Key Exposure** | `config.js` / `.env` gitignored. Use backend proxy for Gemini in production. |
| **XSS** | All AI output sanitized with DOMPurify before DOM insertion. |
| **CSRF** | SameSite=Strict cookies + CORS allowlist. |
| **Brute Force** | express-rate-limit on all `/api/auth` routes. |
| **JWT Theft** | Short-lived access tokens (7d), refresh tokens in httpOnly cookies. |
| **Injection** | Mongoose schema validation + express-validator on all inputs. |
| **Secrets in Headers** | Helmet removes `X-Powered-By`, sets strict CSP. |
| **Token Reuse** | Refresh tokens invalidated on logout and rotation (reuse detection). |
| **HTTPS** | Always deploy over HTTPS. OAuth requires secure origins in production. |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feat/my-feature`
5. Open a Pull Request

**Commit convention**: We follow [Conventional Commits](https://www.conventionalcommits.org/).

---

## 📄 License

MIT License © 2024 ElectaGuide Team

---

## 🏆 Hack2Skill Hackathon

<div align="center">

**Built for the Hack2Skill International Hackathon**

ElectaGuide demonstrates:
- ✅ Deep integration of **5 Google Cloud Services**
- ✅ Production-quality code with JSDoc, error boundaries, rate limiting
- ✅ WCAG 2.1 AA accessibility compliance
- ✅ Real-world civic impact: helping citizens participate in democracy
- ✅ Full-stack architecture with auth, AI, maps, calendar, and analytics

> *"Democracy is not a spectator sport."* — ElectaGuide

</div>

---

## ⚠️ Disclaimer

ElectaGuide is **strictly non-partisan**. It provides general civic education only. Always verify election information with your official government election authority. Not affiliated with any government, political party, or election authority.
