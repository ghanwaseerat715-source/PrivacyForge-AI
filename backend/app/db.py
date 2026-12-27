import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
URL = os.getenv("DATABASE_URL", "sqlite:///./privacyforge.db")
kwargs = {"check_same_thread": False} if URL.startswith("sqlite") else {}
engine = create_engine(URL, connect_args=kwargs)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()
