"""
main.py — FastAPI Application Entry Point

This is where the FastAPI app is created and all routes are connected.
Run this file to start the backend server:
  uvicorn main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import create_db_and_tables, seed_demo_users
from auth import router as auth_router
from routes.users import router as users_router
from routes.audit import router as audit_router
from routes.risk import router as risk_router
from routes.requests import router as requests_router

# ── Create the FastAPI app ───────────────────────────────────────────────────
app = FastAPI(
    title="ZeroTrace API",
    description=(
        "Zero Trust Security Architecture Demo — University Project\n\n"
        "Built with FastAPI + SQLite. Demonstrates Zero Trust principles "
        "through a simple risk engine and policy decision system."
    ),
    version="1.0.0",
)

# ── CORS Configuration ───────────────────────────────────────────────────────
# Allow the Next.js frontend to call this API
# In production, replace "*" with your actual frontend URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://zero-trust-fx71.vercel.app", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register all route modules ───────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(audit_router)
app.include_router(risk_router)
app.include_router(requests_router)


# ── Startup Event ────────────────────────────────────────────────────────────
@app.on_event("startup")
def on_startup():
    """
    This runs automatically when the server starts.
    Creates the database tables and seeds demo data.
    """
    create_db_and_tables()
    seed_demo_users()
    print("🚀 ZeroTrace backend is running!")
    print("📖 API Docs: http://localhost:8000/docs")


# ── Health Check ─────────────────────────────────────────────────────────────
@app.get("/")
def root():
    """Simple health check endpoint."""
    return {
        "message": "ZeroTrace API is running",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    """Health check for Railway/Render deployment monitoring."""
    return {"status": "healthy"}
