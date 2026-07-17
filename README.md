# ZeroTrace 🔒

> A university demonstration of **Zero Trust security architecture** using Next.js + FastAPI.

**ZERO** = Zero Trust (never trust automatically, always verify)  
**TRACE** = Every access decision is logged and traceable

---

## Demo Accounts

| Username | Password | Role |
|---|---|---|
| `student1` | `pass123` | Student |
| `teacher1` | `pass123` | Teacher |
| `admin1` | `pass123` | Admin |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 + TypeScript + Tailwind CSS |
| Backend | Python 3 + FastAPI |
| Database | SQLite + SQLModel |
| Auth | JWT (python-jose) |
| Frontend Hosting | Vercel |
| Backend Hosting | Railway |

---

## How It Works

### Risk Engine
Every login is evaluated by a simple rule-based engine:

```
Device Trusted  → +30 points
MFA Enabled     → +30 points
Known Location  → +20 points
No Failed Logins → +20 points
Maximum Score   → 100
```

### Policy Engine
```
Score >= 80  → ✅ Allow
Score 50-79  → ⚠️  Require MFA
Score < 50   → ❌ Deny
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.10+

### 1. Clone the repository
```bash
git clone https://github.com/Syedsaadhhh/Zero-Trust-.git
cd Zero-Trust-
```

### 2. Start the Backend
```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

Backend runs at: http://localhost:8000  
API Docs: http://localhost:8000/docs

### 3. Start the Frontend
```bash
cd frontend

# Copy env file
copy .env.example .env.local

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: http://localhost:3000

---

## Deployment

### Frontend (Vercel)
1. Go to [vercel.com](https://vercel.com)
2. Import the `frontend/` folder from GitHub
3. Set environment variable: `NEXT_PUBLIC_API_URL=<your-railway-url>`
4. Deploy

### Backend (Railway)
1. Go to [railway.app](https://railway.app)
2. Create a new project from the `backend/` folder
3. Set environment variable: `SECRET_KEY=<your-secret>`
4. Railway auto-detects the `Procfile` and deploys

---

## Project Structure
```
Zero-Trust-/
├── frontend/              ← Next.js App
│   ├── app/
│   │   ├── page.tsx       ← Landing page
│   │   ├── login/         ← Login page
│   │   ├── about/         ← About page
│   │   └── dashboard/
│   │       ├── student/   ← Student dashboard
│   │       ├── teacher/   ← Teacher dashboard
│   │       └── admin/     ← Admin dashboard
│   ├── components/        ← Reusable UI components
│   └── lib/               ← API helpers, auth utils
│
└── backend/               ← FastAPI
    ├── main.py            ← App entry point
    ├── models.py          ← Database models
    ├── database.py        ← SQLite setup
    ├── auth.py            ← JWT authentication
    ├── risk_engine.py     ← Risk score calculator
    ├── policy_engine.py   ← Access decision logic
    └── routes/            ← API route handlers
```

---

## Team — Group Delta

- Syed Muhammad Saad (985-2025)
- Raed Asim
- Mustafa Ahmed

**Course:** Security Architecture  
**Submitted to:** Muhammad Ahsan Khan
