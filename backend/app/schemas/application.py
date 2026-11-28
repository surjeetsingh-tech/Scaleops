from pydantic import BaseModel
from datetime import datetime
from app.models.application import ApplicationStage
from app.schemas.job import JobResponse
from app.schemas.user import UserResponse

class ApplicationResponse(BaseModel):
    id: int
    resume_path: str
    current_stage: ApplicationStage
    applied_at: datetime
    job_id: int
    candidate_id: int

    class Config:
        from_attributes = True


class ApplicationDetailResponse(BaseModel):
    id: int
    resume_path: str
    current_stage: ApplicationStage
    applied_at: datetime
    job: JobResponse
    candidate: UserResponse

    class Config:
        from_attributes = True

class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStage
