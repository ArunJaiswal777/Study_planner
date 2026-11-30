[README.md](https://github.com/user-attachments/files/35615147/README.md)
# StudyFlow AI — Smart Study Planner

A full-stack study management platform combining a **React + Tailwind CSS** client with a modular **Flask + SQLite** backend and **Groq AI** coaching.

---

## Key Features

- **Dashboard & Analytics** — Track total study time, active subjects, session history, and exam goal progress.
- **Subject & Session Tracking** — Organize subjects by difficulty (`Easy: 20h`, `Medium: 35h`, `Hard: 50h`) and log daily study blocks.
- **Smart Timetable Generator** — Generates difficulty-weighted daily schedules with every 7th day reserved for revision.
- **AI Study Goal & Streak Tracking** — Auto-calculates daily target minutes from exam dates and tracks study streaks (≥ 30 mins/day) via a monthly heatmap.
- **AI Study Coach** — Context-aware study assistant powered by Groq (`openai/gpt-oss-120b`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, Lucide Icons |
| **Backend** | Python, Flask, Flask-SQLAlchemy, SQLite |
| **AI Provider** | Groq API |

---

## Project Structure

```text
study_planner/
├── backend/                  # Modular Flask application
│   ├── app/
│   │   ├── config/           # Environment & app configuration
│   │   ├── extensions/       # SQLAlchemy initialization
│   │   ├── models/           # User, Subject, StudySession, Goal, Reminder
│   │   ├── routes/           # Modular Blueprints
│   │   ├── services/         # Goal, Streak, and Timetable business logic
│   │   ├── utils/            # Auth decorators & helpers
│   │   ├── static/           # CSS assets
│   │   └── templates/        # Jinja2 templates
│   ├── instance/             # Local SQLite database
│   ├── tests/                # Verification scripts
│   ├── .env.example          # Backend environment template
│   ├── requirements.txt      # Python dependencies
│   └── run.py                # Application entry point
│
├── frontend/                 # React + Tailwind CSS client
│   ├── src/
│   │   ├── components/       # Layout, StatCard, DifficultyBadge
│   │   ├── context/          # Global study state (StudyContext)
│   │   ├── pages/            # Dashboard, Subjects, Sessions, Timetable, AI, etc.
│   │   └── utils/            # Client-side scheduling & streak algorithms
│   ├── .env.example          # Frontend environment template
│   ├── tailwind.config.js    # Theme palette (#2E6F40, #FCFBF7, #1C2E24)
│   └── vite.config.js        # Dev server & API proxy
│
├── .gitignore
└── README.md
```

---

## Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/ArunJaiswal777/Study_planner.git
cd Study_planner
```

### 2. Run the Frontend
```bash
cd frontend
cp .env.example .env        # Add your VITE_GROQ_API_KEY
npm install
npm run dev
```
App runs at `http://localhost:5173`.

### 3. Run the Backend
```bash
cd backend
cp .env.example .env        # Add SECRET_KEY, DATABASE_URL, GROQ_API_KEY
pip install -r requirements.txt
python run.py
```
Server runs at `http://127.0.0.1:5000`.

---

## Environment Variables

**`frontend/.env`**
```env
VITE_GROQ_API_KEY=your-groq-api-key-here
```

**`backend/.env`**
```env
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///study_planner.db
GROQ_API_KEY=your-groq-api-key-here
```
