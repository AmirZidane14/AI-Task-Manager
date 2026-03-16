# AI Task Manager - Project Setup Guide

## Prerequisites Installed
- Node.js v24.14.0
- npm 11.11.1
- Angular CLI 21.2.2
- Python 3.14.3

## What's Been Created

### Frontend (Angular)
- `frontend/` - Angular 21 project with Angular Material
- Environment configs in `src/environments/`
- Auth service with Google OAuth
- Task service with Firestore CRUD
- Dashboard with stats and Chart.js
- Task list with AI assistant integration

### Backend (FastAPI)
- `backend/` - Python FastAPI project
- AI endpoints for Claude integration
- Dockerfile for Cloud Run deployment

---

## Next Steps - You Need To Do These:

### 1. Get API Keys

**Firebase:**
1. Go to https://console.firebase.google.com/
2. Create a new project
3. Enable Authentication → Google Sign-in
4. Enable Firestore Database (start in test mode)
5. Go to Project Settings → General
6. Copy your Firebase config

**Claude API:**
1. Go to https://www.anthropic.com/
2. Sign up / Sign in
3. Go to API → Get API Keys
4. Copy your API key

### 2. Configure the App

**Frontend - Update `frontend/src/environments/environment.ts`:**
```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  },
  backendUrl: "http://localhost:8000"
};
```

**Backend - Update `.env` file:**
```
ANTHROPIC_API_KEY=your_claude_api_key_here
```

### 3. Install Dependencies & Run

**Frontend:**
```bash
cd frontend
npm install
npm start
```

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 4. Test the App

1. Open http://localhost:4200
2. Sign in with Google
3. Create some tasks
4. Try the AI features

---

## Deployment (Later)

**Frontend → Firebase Hosting:**
```bash
cd frontend
firebase init hosting
firebase deploy
```

**Backend → Cloud Run:**
```bash
gcloud run deploy
```
