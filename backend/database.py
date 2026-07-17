"""
database.py — SQLite connection and demo data seeding

SQLite stores everything in a single file (zerotrace.db).
No server needed — the file is created automatically on first run.
"""

from sqlmodel import SQLModel, Session, create_engine, select
from passlib.context import CryptContext

from models import User, AuditLog, AccessRequest

# SQLite database file will be created in the backend folder
DATABASE_URL = "sqlite:///./zerotrace.db"

# Create the SQLAlchemy engine (connect_args is required for SQLite + FastAPI)
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

# Password hashing setup using bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def create_db_and_tables():
    """Create all database tables if they don't exist yet."""
    SQLModel.metadata.create_all(engine)


def get_session():
    """
    FastAPI dependency — provides a database session for each request.
    The 'with' block ensures the session closes automatically after each request.
    """
    with Session(engine) as session:
        yield session


def hash_password(plain_password: str) -> str:
    """Convert a plain text password to a bcrypt hash."""
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check if a plain text password matches the stored hash."""
    return pwd_context.verify(plain_password, hashed_password)


def seed_demo_users():
    """
    Create demo users on first startup if they don't already exist.
    These are the accounts you use to test the application.
    
    Demo credentials:
      student1 / pass123
      teacher1 / pass123
      admin1   / pass123
    """
    with Session(engine) as session:
        # Check if users already exist — don't seed twice
        existing = session.exec(select(User)).first()
        if existing:
            return

        demo_users = [
            User(
                username="student1",
                hashed_password=hash_password("pass123"),
                role="student",
                full_name="Ahmed Khan",
                mfa_enabled=True,
                failed_login_attempts=0,
            ),
            User(
                username="student2",
                hashed_password=hash_password("pass123"),
                role="student",
                full_name="Sara Ali",
                mfa_enabled=False,
                failed_login_attempts=2,
            ),
            User(
                username="student3",
                hashed_password=hash_password("pass123"),
                role="student",
                full_name="Bilal Raza",
                mfa_enabled=False,
                failed_login_attempts=5,
            ),
            User(
                username="teacher1",
                hashed_password=hash_password("pass123"),
                role="teacher",
                full_name="Dr. Ahsan Khan",
                mfa_enabled=True,
                failed_login_attempts=0,
            ),
            User(
                username="admin1",
                hashed_password=hash_password("pass123"),
                role="admin",
                full_name="System Admin",
                mfa_enabled=True,
                failed_login_attempts=0,
            ),
        ]

        for user in demo_users:
            session.add(user)

        # Also seed some sample access requests
        sample_requests = [
            AccessRequest(
                student_username="student1",
                resource_name="Lab Results",
                status="pending",
            ),
            AccessRequest(
                student_username="student2",
                resource_name="Grade Records",
                status="approved",
                reviewed_by="teacher1",
            ),
            AccessRequest(
                student_username="student3",
                resource_name="Research Database",
                status="rejected",
                reviewed_by="teacher1",
            ),
        ]

        for req in sample_requests:
            session.add(req)

        session.commit()
        print("✅ Demo users and data seeded successfully.")
