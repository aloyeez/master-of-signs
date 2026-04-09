# Master of Signs

An interactive web app for learning European road signs, built with React, TypeScript, and Ionic. Supports Czech and Austrian signs with multiple study modes, progress tracking, and optional cross-device sync via Firebase.

## Features

- **Flashcards** — flip through sign images with spaced-repetition style learning
- **Multiple-choice quizzes** — pick the correct meaning from four options
- **True/False quizzes** — quick-fire format for testing recall
- **Progress tracking** — per-sign mastery (requires 5 correct answers at 80%+ accuracy), category stats, streaks, and quiz history
- **Cross-device sync** — export/import progress using a 6-digit PIN (no account required); data expires after 10 minutes
- **Three languages** — English, Czech, Slovak
- **Dark/light mode**
- **Mobile-ready** — Capacitor bridge for Android/iOS, hardware back button support

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| UI / mobile | Ionic React 8, Chakra UI v3 |
| Native bridge | Capacitor 7 |
| Animations | Framer Motion |
| Routing | React Router v5 |
| State | Context API + custom hooks |
| Storage | localStorage (primary), Firebase Firestore (sync) |
| Testing | Vitest (unit), Cypress (e2e) |

## Project Structure

```
src/
├── components/        # Reusable UI components
├── contexts/          # LanguageContext, ProgressContext
├── data/              # Static sign data (CZ, AT)
├── hooks/             # useProgress, useTranslation, useBackButton
├── pages/             # Route components (home, quiz, flashcards, stats, settings…)
├── services/          # progressService, syncService (Firebase), wikipediaService
├── translations/      # en.ts, cs.ts, sk.ts
├── config/            # Firebase initialization
└── types/             # TypeScript type definitions
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase (optional)

Cloud sync requires a Firebase project with Firestore enabled. Copy the example env file and fill in your credentials:

```bash
cp .env.example .env
```

See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for step-by-step instructions. The app works fully offline without Firebase configured.

### 3. Run the dev server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |
| `npm run test.unit` | Run unit tests with Vitest |
| `npm run test.e2e` | Run end-to-end tests with Cypress |
| `npm run lint` | Lint with ESLint |

## Cloud Sync

Progress can be transferred between devices without an account:

1. Open **Settings → Export** on device A — a 6-digit PIN is generated
2. Open **Settings → Import** on device B — enter the PIN
3. Choose merge strategy: replace, merge, or keep existing
4. PIN expires after 10 minutes automatically

Data stored in Firestore contains only quiz progress — no personal information.

## Roadmap / Possible Extensions

- Add more countries (Germany, Slovakia, Poland)
- Spaced-repetition scheduling algorithm
- Offline PWA with service worker
- User accounts for persistent cloud storage
- Leaderboards / social features
