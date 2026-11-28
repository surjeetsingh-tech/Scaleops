from pydantic import BaseModel
from datetime import datetime
from app.models.job import JobStatus

class JobBase(BaseModel):
    title: str
    description: str
    skills_required: str

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: int
    status: JobStatus
    created_at: datetime
    recruiter_id: int

    class Config:
        from_attributes = True