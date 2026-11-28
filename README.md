#### ScaleOps ATS (Applicant Tracking System)

ScaleOps is a full-stack web application that connects companies and job seekers. **Recruiters** can post new job openings and review candidate resumes, while **Candidates** can search for jobs based on their skills and apply with a PDF resume. 

#### Live Links

* **Frontend Live App: scaleops-frontend-zkqw.vercel.app

#### Main Features

#### 1. Authentication & Role-Based Access

* Users can sign up and log in by choosing their role (**Candidate** or **Recruiter**).
* Uses **JWT (JSON Web Tokens)** for secure login and automatically redirects users to their specific dashboard.

#### 2. Recruiter Dashboard

* **Live Hiring Analytics:** Displays the total number of active jobs and candidate counts across 5 hiring stages (Applied, Screening, Interview, Offered, Rejected).
* **Post New Jobs:** Recruiters can publish new job openings with a title, required skills, and description.
* **Manage Applications:** View all applicants in a table, filter candidates by stage, and open/view their **PDF Resumes** in one click.
* **Status Updates & Background Tasks:** Changing a candidate's stage triggers an asynchronous background worker (FastAPI BackgroundTasks) to send email notifications without slowing down the app.

#### 3. Candidate Dashboard

* **Search & Filter Jobs:** Candidates can browse active jobs and search in real time by job title or skills (e.g., Python, React).
* **Apply with PDF:** Candidates can upload a .pdf resume to apply. Includes file type validation and prevents applying to the same job twice.

#### Tech Stack

* **Frontend:** React, Bootstrap 5, Axios, React Router
* **Backend:** Python, FastAPI, SQLAlchemy, JWT Authentication
* **Database:** PostgreSQL / SQLite
* **Deployment:** Vercel (Frontend) & Render (Backend)

#### Project Structure


Scaleops/
├── backend/               # Python FastAPI Backend
│   ├── app/
│   │   ├── core/          # Security (JWT) & Background Email Tasks
│   │   ├── database/      # Database connection setup
│   │   ├── models/        # Database tables (User, Job, Application)
│   │   ├── routers/       # API endpoints (Auth, Jobs, Applications)
│   │   ├── schemas/       # Pydantic data validation
│   │   └── main.py        # Main server entry point
│   └── requirements.txt   # Python dependencies
│
└── frontend/              # React + Bootstrap Frontend
    ├── src/
    │   ├── components/    # Reusable Navbar
    │   ├── context/       # Global login state (AuthContext)
    │   ├── pages/         # AuthPage, CandidateDashboard, RecruiterDashboard
    │   ├── utils/         # Axios API configuration
    │   └── App.jsx        # Protected routing
    └── package.json       # React dependencies


#### How to Run Locally

#### Step 1: Start the Backend

1. Open a terminal and go to the backend folder: 

bash

cd backend


2. Create a virtual environment and install dependencies: 

bash

python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt


3. Create a .env file inside backend/ and add: 


DATABASE_URL=sqlite:///./scaleops.db
SECRET_KEY=your_secret_key_here
ALGORITHM=HS256


4. Run the FastAPI server: 

bash

uvicorn app.main:app --reload



#### Step 2: Start the Frontend

1. Open a new terminal and go to the frontend folder: 

bash

cd frontend

2. Install packages and start the app: 

bash

npm install
npm run dev


3. Open http://localhost:5173 in your browser.

