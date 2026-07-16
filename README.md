<div align="center">
  <img width="1200" height="475" alt="Haydovchi AI Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

  # 🚗 Haydovchi AI
  **Uzbekistan's Premier AI-Powered Driving Test Simulator & Prep Platform**

  [![React](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)](https://react.dev)
  [![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite)](https://vite.dev)
  [![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)
  [![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com)
  [![Gemini](https://img.shields.io/badge/Gemini_AI-3.5_Flash-0284C7?style=for-the-badge&logo=google-gemini)](https://ai.google.dev/)
  [![Language](https://img.shields.io/badge/Language-Uzbek%20(O'zbekcha)-0096B1?style=for-the-badge)](#)
</div>

---

## 📌 Overview

**Haydovchi AI** (meaning *Driver AI* in Uzbek) is a modern web-based exam simulator specifically designed to help aspiring drivers in Uzbekistan prepare for the official theoretical driver's license exam. 

By combining the latest **Vite 6 + React 19** stack, responsive Tailwind CSS styling, and Google's **Gemini AI model (`gemini-3-flash-preview`)**, this app offers structured preparation paths, real-time analytics, and personalized guidance written entirely in **Uzbek**.

---

## ❓ The Problem & Our Solution

### The Problem
* **Rigid & Complex Rules:** The Uzbekistan Road Rules (Yo'l harakati qoidalari - YHQ) consist of hundreds of dry regulations and signs that are difficult to memorize in isolation.
* **Lack of Explanations:** Traditional test-prep applications score tests but fail to explain *why* an answer is incorrect, leaving students confused.
* **One-Size-Fits-All Approach:** Students often waste time practicing topics they already know, while neglecting their weakest areas.
* **Exam Anxiety:** Aspiring drivers have no way of knowing when they are truly ready for the actual exam, leading to failed attempts and repeated fees.

### Our Solution (Haydovchi AI)
1. **AI Explanations for Mistakes:** Every incorrect answer on practice runs is accompanied by a detailed, easy-to-understand explanation generated with Uzbek context.
2. **Personalized Study Recommendations:** Utilizing the Gemini API, the platform assesses the user's historic performance and generates custom daily tasks.
3. **Dynamic Readiness Score:** A real-time readiness meter (0% to 100%) dynamically updates based on test histories to indicate when a student is test-ready.
4. **Authentic Exam Simulation:** Standardized simulator mode recreates actual exam conditions (20 questions, 20 minutes, 16/20 pass threshold).

---

## ✨ Key Features

* 🤖 **AI Personal Coach (Gemini AI):** Custom study recommendations and a three-step daily plan generated dynamically based on your history.
* 📝 **Real Exam Simulator:** Simulates the actual theoretical exam in Uzbekistan with 20 questions and a timer.
* ⚡ **Knowledge Marathon (Bilimlar Maratoni):** 50 randomly pulled questions to challenge yourself and build core speed.
* 🎫 **Ticket-by-Ticket Study (Biletlar Rejimi):** Structured study using chronological question tickets.
* 📈 **Growth & Performance Analytics:** A visual representation of study score changes over time powered by interactive Area Charts.
* 🔒 **Secure Google Sign-In & Sync:** Synchronized progress across devices using Firebase Authentication and Cloud Firestore.

---

## 🛠️ Technology Stack

* **Frontend Framework:** React 19 (Hooks, Context, Router v7)
* **Build System & Tooling:** Vite 6 + TypeScript (linting & build-optimization)
* **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), framer-motion (animations), Lucide React (vector icons), and custom shadcn/ui components.
* **Data Visualization:** Recharts (responsive SVG Area Charts for learning dynamics).
* **Backend Platform:** Firebase (Google Authentication, Cloud Firestore Database, Security Rules).
* **AI Engine:** Google GenAI SDK (`@google/genai`) using the `gemini-3-flash-preview` model with structured JSON schema outputs.

---

## 📂 Project Structure

```alignment
Haydovchi-AI/
├── .claude/                     # Claude Code config
├── components/                  # Global components & shadcn UI
│   └── ui/                      # shadcn core blocks (button, card, progress, etc.)
├── database/                    # Python scripts & SQL seeds (data export pipeline)
├── lib/                         # Global utility scripts
│   └── utils.ts                 # Class merger (cn) util
├── public/                      # Static assets
│   ├── data/
│   │   └── questions.json      # Autoritative global question bank (740KB+)
│   └── media/                   # Image assets and graphics
├── src/                         # Application source files
│   ├── components/              # App-specific UI (LoadingState, ErrorMessage, PageWrapper)
│   ├── context/
│   │   └── AuthContext.tsx      # Google Auth state manager & Firestore sync
│   ├── lib/
│   │   ├── firebase.ts          # Firebase SDK client initialization
│   │   └── questions.ts         # Question loader, ticket filters, & shuffle functions
│   ├── pages/                   # Application views
│   │   ├── AdminPanel.tsx       # Question and user management dashboard
│   │   ├── Dashboard.tsx        # Main student hub, readiness display, quick actions
│   │   ├── ExamPage.tsx         # Timer-based exam simulation engine
│   │   ├── LandingPage.tsx      # Clean landing page with interactive simulator previews
│   │   ├── PracticePage.tsx     # Practice hub featuring AI study recommendations
│   │   ├── ProgressPage.tsx     # Analytics dashboard with progress charts & test history
│   │   └── ResultsPage.tsx      # Exam scorecard and review of errors with explanations
│   ├── services/
│   │   └── geminiService.ts     # Gemini AI prompt engine & schema declarations
│   ├── types.ts                 # Main TypeScript interfaces (Question, UserProgress, etc.)
│   ├── App.tsx                  # App routes with AnimatePresence transitions
│   ├── index.css                # Global styles, variables, and typography
│   └── main.tsx                 # React DOM mount point
├── firestore.rules              # Cloud Firestore security and validation rules
├── firebase-applet-config.json  # Safe public Firebase app identifier metadata
├── firebase-blueprint.json      # Comprehensive schema map for database validation
├── vite.config.ts               # Vite server configurations
└── package.json                 # NPM scripts & dependencies
```

---

## 🗄️ Firestore Data Model

The application follows a structured, rules-validated database schema documented in `firestore.rules`:

### 1. User Profiles (`users/{uid}`)
```json
{
  "uid": "string",
  "email": "string (verified email)",
  "displayName": "string",
  "role": "user | admin",
  "subscriptionStatus": "none | active",
  "subscriptionExpiry": "ISO date string"
}
```

### 2. Live Student Progress (`users/{uid}/progress/current`)
*Singleton document per user to avoid reads-overhead:*
```json
{
  "uid": "string",
  "readinessScore": 78, // (0-100%)
  "dailyGoalReached": true
}
```

### 3. Test Histories (`users/{uid}/history/{testId}`)
*Append-only logs of completed exams. Writing is permitted; modifications and deletions are forbidden by security rules:*
```json
{
  "id": "string (unique timestamp)",
  "date": "string (ISO timestamp)",
  "score": 18,
  "totalQuestions": 20
}
```

---

## 🚀 Getting Started

### 📋 Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) and **npm** installed on your system.

### 🔧 Installation & Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Haydovchi-AI.git
   cd Haydovchi-AI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory (based on `.env.example`) and supply your Gemini API key:
   ```env
   GEMINI_API_KEY="your-gemini-api-key-here"
   APP_URL="http://localhost:3000"
   ```

4. **Launch Development Server:**
   ```bash
   npm run dev
   ```
   *The application will boot at [http://localhost:3000](http://localhost:3000).*

---

## 🛠️ Build & Commands

* `npm run dev` — Boots the local Vite server (accessible on `0.0.0.0:3000`).
* `npm run build` — Generates optimized production build inside `dist/`.
* `npm run preview` — Previews the built production app locally.
* `npm run lint` — Runs TypeScript compile-checks (`tsc --noEmit`) to verify types.
* `npm run clean` — Removes the build directory `dist/`.

---

## 👮 Admin Access & Setup

* Administrative privileges grant users access to the `/admin` workspace.
* Admin rights can be granted by modifying the `role` field on a user's document inside Firestore to `'admin'`.
* **Bootstrap Path:** The email `baratovarslon8@gmail.com` with email verification bypassed is hardcoded in `firestore.rules` and `src/App.tsx` as the first boot administrator. You can use this account or change the hardcoded email in the source code to bootstrap your own admin status.
