# NagarMitram: AI-Powered Civic Issue Management Platform

**NagarMitram** is a civic issue reporting and management platform bridging citizens and municipal authorities. Citizens report local problems (potholes, broken streetlights, sanitation issues, etc.) via an Expo/React Native mobile app, while administrators track, route, analyze, and resolve issues in real time through a Next.js dashboard.

---

## Repository Structure

```text
NagarMitram/
├── NagarMitram_Dashboard/     # Next.js 14 Admin Dashboard (port 3001)
│   ├── app/                   # Next.js App Router pages & API routes
│   ├── components/            # Dashboard, Map, Charts, and AI Chat components
│   ├── lib/                   # API utilities, hooks, and helpers
│   ├── project_screenshots/   # Dashboard screenshots (1.png – 6.png)
│   ├── supabase-setup.sql     # PostgreSQL schema, triggers, RLS, and indexes
│   └── README.md              # Dashboard-specific documentation
├── NagarMitram_UserApp/       # React Native / Expo Citizen App (Metro port 8081)
│   ├── src/                   # Screens, services, navigation, contexts, config
│   ├── project_screenshots/   # Mobile app screenshots (1.jpg – 18.jpg)
│   ├── App.tsx                # Root mobile application component
│   └── README.md              # Mobile app documentation
├── ABOUT_THE_PROJECT.md       # Detailed architecture & feature walkthrough
├── .gitignore                 # Root monorepo ignore rules
└── README.md                  # This file
```

---

## Architecture & Tech Stack

Both applications connect directly to **Supabase** (PostgreSQL, Storage, and Real-time WebSockets) and **Firebase Authentication**.

| Layer | Technologies |
| :--- | :--- |
| **Admin Dashboard** (`NagarMitram_Dashboard/`) | Next.js `14.1.0` (App Router), React `18.2`, TypeScript, Material-UI v5, Tailwind CSS, Zustand, React Query, SWR, Recharts, D3.js, Mapbox GL / Leaflet |
| **AI Integrations** | Anthropic Claude (`@anthropic-ai/sdk`), OpenAI (`openai`), Groq (`groq-sdk`) |
| **Citizen Mobile App** (`NagarMitram_UserApp/`) | Expo `~53.0`, React Native `0.79.5`, React `19.0`, TypeScript, React Navigation v7, `react-native-maps`, `expo-location`, `expo-camera`, `expo-image-picker`, AsyncStorage |
| **Backend & Auth** | Supabase (`@supabase/supabase-js` — PostgreSQL, Storage, Real-time), Firebase Auth |

---

## Prerequisites

- **Node.js** `>= 18.0.0` and **npm** `>= 9.0.0`
- **Expo Go** app (for testing `NagarMitram_UserApp` on a physical device) or Android/iOS emulator

---

## Environment Variables

### 1. Admin Dashboard (`NagarMitram_Dashboard/.env.local`)

Copy `NagarMitram_Dashboard/.env.example` to `NagarMitram_Dashboard/.env.local` and configure your keys:

- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (if used by server routes)
- **Maps:** `NEXT_PUBLIC_MAPBOX_TOKEN`
- **AI Services:** `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` (or Groq key if configured)
- **Auth:** `NEXTAUTH_URL=http://localhost:3001`, `NEXTAUTH_SECRET`, `JWT_SECRET`
- **Optional:** `DATABASE_URL`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_SENTRY_DSN`, AWS S3, SMTP, FCM/APNS

### 2. User App (`NagarMitram_UserApp/`)

- Supabase client configuration lives in `NagarMitram_UserApp/src/config/supabase.ts` (and Firebase config in `src/services/`).
- Do not commit `.env*` files; they are ignored by the root `.gitignore`.

---

## Running Both Apps Locally

Both apps use separate default ports (`3001` and `8081`), so they can run side-by-side without conflicts.

### 1. Install Dependencies

```bash
# Admin Dashboard
cd NagarMitram_Dashboard
npm install

# Citizen Mobile App
cd ../NagarMitram_UserApp
npm install
```

### 2. Start the Admin Dashboard (Port `3001`)

```bash
cd NagarMitram_Dashboard
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### 3. Start the Citizen Mobile App (Port `8081`)

In a second terminal:

```bash
cd NagarMitram_UserApp
npm start
```

Scan the QR code with Expo Go, or press `a` (Android), `i` (iOS), or `w` (Web) in the Expo CLI.

---

## Database Setup (Supabase)

SQL scripts for initializing the PostgreSQL schema, triggers, RLS policies, and storage buckets are included in `NagarMitram_Dashboard/`:
- `NagarMitram_Dashboard/supabase-setup.sql`
- `NagarMitram_Dashboard/supabase-notification-triggers.sql`
- `NagarMitram_Dashboard/supabase-storage-setup.md`

---

## Screenshots

### Admin Dashboard (`NagarMitram_Dashboard`)

<table>
  <tr>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/1.png" width="400" alt="Dashboard 1" /></td>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/2.png" width="400" alt="Dashboard 2" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/3.png" width="400" alt="Dashboard 3" /></td>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/4.png" width="400" alt="Dashboard 4" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/5.png" width="400" alt="Dashboard 5" /></td>
    <td align="center"><img src="./NagarMitram_Dashboard/project_screenshots/6.png" width="400" alt="Dashboard 6" /></td>
  </tr>
</table>

### Citizen Mobile App (`NagarMitram_UserApp`)

<table>
  <tr>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/1.jpg" width="180" alt="User App 1" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/2.jpg" width="180" alt="User App 2" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/3.jpg" width="180" alt="User App 3" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/4.jpg" width="180" alt="User App 4" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/5.jpg" width="180" alt="User App 5" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/6.jpg" width="180" alt="User App 6" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/7.jpg" width="180" alt="User App 7" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/8.jpg" width="180" alt="User App 8" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/9.jpg" width="180" alt="User App 9" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/10.jpg" width="180" alt="User App 10" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/11.jpg" width="180" alt="User App 11" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/12.jpg" width="180" alt="User App 12" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/13.jpg" width="180" alt="User App 13" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/14.jpg" width="180" alt="User App 14" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/15.jpg" width="180" alt="User App 15" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/16.jpg" width="180" alt="User App 16" /></td>
  </tr>
  <tr>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/17.jpg" width="180" alt="User App 17" /></td>
    <td align="center"><img src="./NagarMitram_UserApp/project_screenshots/18.jpg" width="180" alt="User App 18" /></td>
    <td></td>
    <td></td>
  </tr>
</table>

---

## Further Reading

- [ABOUT_THE_PROJECT.md](./ABOUT_THE_PROJECT.md) — Full architectural overview, database schema details, and real-time data flows
- [NagarMitram_Dashboard/README.md](./NagarMitram_Dashboard/README.md) — Admin Dashboard documentation
- [NagarMitram_UserApp/README.md](./NagarMitram_UserApp/README.md) — Citizen Mobile App documentation
