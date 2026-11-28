from sqlalchemy import Integer,String, Column,Enum,Text,ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.database.session import Base
from datetime import datetime
import enum

class JobStatus(str, enum.Enum):
    OPEN = "open"
    CLOSED = "closed"

class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    skills_required = Column(String(255), nullable=False)
    status = Column(Enum(JobStatus), default=JobStatus.OPEN, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    recruiter_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    posted_by = relationship("User", back_populates="jobs_posted")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")