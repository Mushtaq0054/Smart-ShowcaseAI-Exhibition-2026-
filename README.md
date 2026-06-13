# 🎓 smart-ShowcaseAI-Exhibition-2026

An AI-powered, interactive Project Exhibition & Secure Voting platform built with Next.js and Firebase Firestore, designed to showcase student projects with dynamic multilingual AI assistants.

---

## 🌟 Key Features

*   **🎙️ Multilingual AI Assistant (Gemini-Powered):** 
    *   Interactive chat interface for every project.
    *   Full support for **English**, **Urdu**, and **Roman Urdu** (Urdu written in Latin script).
    *   Integrated with Gemini 1.5/2.5 models to act as a custom mentor for each project.
*   **🚪 Language Selection Gatekeeper:** 
    *   Forced language choice modal on entering chat rooms to establish seamless language consistency.
*   **🗳️ Secure Voting System:**
    *   IP and device-fingerprint based duplicate vote detection to ensure fair competition.
    *   Admin-controlled voting window (open/closed via manual override or datetime settings).
*   **📋 Admin Dashboard (Control Center):**
    *   **Drag-and-Drop Reordering:** Easily change the display priority of projects by dragging rows up and down.
    *   **Settings Management:** Dynamically change event name, organizer info, and categories.
    *   **API Key Rotation:** Multi-key fallback manager to automatically rotate Gemini API keys if quotas are reached.
*   **📊 Dynamic Visitor Analytics:**
    *   Real-time visitor counts tracked per project page visit and displayed on the dashboard.
*   **📱 Fully Responsive UI/UX:**
    *   Sleek dark-mode aesthetic with modern glassmorphism elements, optimized for desktop and mobile screens.

---

## 🛠️ Tech Stack

*   **Framework:** Next.js 14 (App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS (Vanilla styling rules)
*   **Database:** Firebase Firestore (NoSQL Database)
*   **AI Integration:** Google Generative AI (Gemini SDK)
*   **Authentication:** Cookie-based session administration

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/smart-ShowcaseAI-Exhibition-2026.git
cd smart-ShowcaseAI-Exhibition-2026
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the root directory and add the following keys:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

### 4. Seed database (Optional)
To populate the database with default projects and sample details:
```bash
npm run seed
```

### 5. Setup Admin Credentials
To create or reset the administrator password:
```bash
npm run setup-admin
```
*Follow the terminal prompt to enter a secure password.*

### 6. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the homepage or go to `/dev-tools-9x` to access the admin dashboard.

---

## 📂 Project Structure

```text
├── app/
│   ├── api/                 # API Routes (Analytics, Voting, Admin, Gemini)
│   ├── dev-tools-9x/        # Admin Dashboard & Login Views
│   ├── project/[id]/        # Individual Project Chat Room Page
│   ├── layout.tsx           # Global Next.js Layout
│   └── page.tsx             # Exhibition Homepage
├── components/              # Reusable UI Components (VoiceInput, ChatBubble, Cards)
├── lib/                     # Firebase utilities, Gemini setup, Translations, Types
├── scripts/                 # Setup scripts (Database seed & Admin creation)
├── public/                  # Assets (Images, Icons)
└── tailwind.config.ts       # Tailwind CSS Config
```

---

## 🔒 Security Features

1.  **Voting Safeguards:**
    *   Hashing of combination: `IP + User-Agent + ProjectId` to prevent users from casting multiple votes on the same project.
2.  **Admin Protection:**
    *   Secured endpoints using server-side NextRequest cookie validation (`admin_session`) and password hashing using `bcryptjs`.
3.  **API Key Safety:**
    *   API keys are kept secure in database storage rather than environment files, allowing real-time rotation without restarting the server.
```
