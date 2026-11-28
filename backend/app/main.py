import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.session import engine, Base
from app.models import User, Job, Application
from app.routers import auth, jobs, applications
from fastapi.staticfiles import StaticFiles


UPLOAD_DIR = "uploaded_resumes"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Scaleops", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.mount("/uploaded_resumes", StaticFiles(directory=UPLOAD_DIR), name="uploaded_resumes")


app.include_router(auth.router)
app.include_router(jobs.router) 
app.include_router(applications.router)

@app.get("/")
def read_root():
    return{"status": "ScaleOps Engine is Online and Synchronized"}