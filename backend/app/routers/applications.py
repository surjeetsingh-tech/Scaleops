import os
import uuid
from fastapi import HTTPException, status, Depends, APIRouter, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
from fastapi import BackgroundTasks
from app.schemas.application import ApplicationStatusUpdate
from app.core.notifications import send_status_update_email_task
from app.database.session import get_db
from app.models.user import User, UserRole
from app.models.job import Job
from app.models.application import Application,ApplicationStage
from app.schemas.application import ApplicationResponse, ApplicationDetailResponse
from app.routers.auth import get_current_user
from sqlalchemy import func

router = APIRouter(prefix="/applications", tags=["Application Operations Engine"])
UPLOAD_DIR = "uploaded_resumes"

@router.post("/submit", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def submit_job_application(
    job_id: int = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)):

    if current_user.role != UserRole.CANDIDATE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation restricted. Only candidate accounts can submit job applications."
        )

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Target job opening record not found inside system directory."
        )    

    existing_app = db.query(Application).filter(Application.job_id == job_id, Application.candidate_id == current_user.id).first()
    if existing_app:
      raise HTTPException(
        status_code=400,
        detail="You have already submitted an application profile for this specific opening."
      )

    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Invalid document structure parameter format. Only PDF files are permitted."
        )

    unique_filename=f"{uuid.uuid4()}_{file.filename}"
    file_save_path = os.path.join(UPLOAD_DIR,unique_filename)

    try:
        with open(file_save_path, "wb") as buffer:
            buffer.write(file.file.read())
    except Exception:
        raise HTTPException(status_code=500, detail="Local disk streaming storage execution write failed.")

    new_application = Application(
        resume_path=file_save_path,
        job_id=job_id,
        candidate_id=current_user.id
    )
    db.add(new_application)
    db.commit()
    db.refresh(new_application)
    return new_application

@router.get("/dashboard", response_model=List[ApplicationDetailResponse])
def view_recruiter_applications_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.RECRUITER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized profile tracking data grid logs. Restricted dashboard visibility parameters."
        )
    
    applications_list = db.query(Application).all()
    return applications_list

@router.patch("/{application_id}/status", response_model=ApplicationDetailResponse)
def update_application_stage_status(
    application_id:int,
    status_update: ApplicationStatusUpdate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)):
    if current_user.role != UserRole.RECRUITER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation restricted. Only recruiter profiles can manage application pipelines status flows."
        )

    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application record tracking reference id {application_id} not found."
        )
    application.current_stage = status_update.status
    db.commit()
    db.refresh(application)

    background_tasks.add_task(
        send_status_update_email_task,
        candidate_email=application.candidate.email,
        candidate_name=application.candidate.name,
        new_stage=application.current_stage.value,
        job_title=application.job.title
    )
    return application

@router.get("/metrics/summary")
def get_recruiter_dashboard_analytics_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)):
    if current_user.role != UserRole.RECRUITER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Analytics reporting metrics are restricted to Recruiter accounts."
        )
    
    stage_counts = db.query(
        Application.current_stage,
        func.count(Application.id).label("total")).group_by(Application.current_stage).all()
    analytics_payload = {stage.value: count for stage, count in stage_counts}
    for default_stage in ApplicationStage:
        if default_stage.value not in analytics_payload:
            analytics_payload[default_stage.value]=0

    total_jobs = db.query(Job).count()
    return {
        "total_active_jobs_count": total_jobs,
        "application_pipeline_metrics": analytics_payload
    }






  