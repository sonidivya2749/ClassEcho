from sqlalchemy import Column, String, DateTime
from sqlalchemy.orm import declarative_base
from datetime import datetime, timedelta, timezone
import uuid

Base = declarative_base()

class Lecture(Base):
    __tablename__ = "lectures"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4())[:8])

    title = Column(String, nullable=False)
    video_path = Column(String, nullable=False)
    
    created_at = Column(DateTime, default=lambda : datetime.now(timezone.utc))
    expires_at = Column(DateTime, default=lambda: datetime.now(timezone.utc) + timedelta(hours=24))
    