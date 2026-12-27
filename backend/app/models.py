from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from .db import Base
class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True)
    kind = Column(String(40), nullable=False)
    status = Column(String(30), nullable=False)
    duration_ms = Column(Float, nullable=True)
    details = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
