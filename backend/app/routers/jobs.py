from fastapi import HTTPException, Depends, APIRouter, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.user import User, UserRole
from app.models.job import Job
from app.schemas.job import JobCreate, JobResponse
from app.routers.auth import get_current_user

router = APIRouter(prefix="/jobs", tags=["Job Management"])

@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JobCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.RECRUITER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation restricted. Only recruiters can publish new job listings."
        )
    new_job = Job(
        title=job_in.title,
        description=job_in.description,
        skills_required=job_in.skills_required,
        recruiter_id=current_user.id
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/", response_model=List[JobResponse])
def get_all_jobs(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    jobs = db.query(Job).all()
    return jobs 

@router.get("/{job_id}", response_model=JobResponse)
def get_job_by_id(job_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(Job).filter(job_id == Job.id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job record with id {job_id} does not exist."
        )
    return job










