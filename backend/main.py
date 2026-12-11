from fastapi import FastAPI, Depends, HTTPException, status, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime

import database
import models
import schemas
import auth
import crud
import sandbox
import ai

# Initialize FastAPI application
app = FastAPI(
    title="SkillNex API Server",
    description="Backend API services supporting coding compilations, AI mentor assistance, mock assessments, and career tracking.",
    version="1.0.0"
)

# Enable CORS for the frontend development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database tables on startup
models.Base.metadata.create_all(bind=database.engine)

# --- Root Endpoint ---
@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "SkillNex Core API Backend",
        "documentation": "/docs"
    }

# --- Authentication APIs ---
@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_username = crud.get_user_by_username(db, username=user.username)
    if db_username:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    db_email = crud.get_user_by_email(db, email=user.email)
    if db_email:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    return crud.create_user(db=db, user=user)

@app.post("/api/auth/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    # Check by username
    user = crud.get_user_by_username(db, username=form_data.username)
    if not user:
        # Check by email
        user = crud.get_user_by_email(db, email=form_data.username)
        
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username, email, or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

# Alternative JSON body sign-in endpoint for easier frontend Axios requests
@app.post("/api/auth/login", response_model=schemas.Token)
def login_json(login_data: schemas.UserLogin, db: Session = Depends(database.get_db)):
    user = crud.get_user_by_username(db, username=login_data.username_or_email)
    if not user:
        user = crud.get_user_by_email(db, email=login_data.username_or_email)
        
    if not user or not auth.verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username, email, or password"
        )
        
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# --- Projects & Files APIs ---
@app.get("/api/projects", response_model=List[schemas.ProjectResponse])
def read_projects(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return crud.get_projects(db, user_id=current_user.id)

@app.post("/api/projects", response_model=schemas.ProjectResponse)
def create_new_project(project: schemas.ProjectCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Record recent workspace activity
    crud.create_activity(db, f"Created Project '{project.name}'", "Workspace", current_user.id)
    return crud.create_project(db=db, project=project, user_id=current_user.id)

@app.delete("/api/projects/{project_id}")
def delete_user_project(project_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    success = crud.delete_project(db, project_id=project_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found or unauthorized")
    return {"detail": "Project deleted successfully"}

@app.post("/api/projects/{project_id}/files", response_model=schemas.FileResponse)
def create_project_file(project_id: int, file: schemas.FileCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Check if project belongs to user
    project = db.query(models.Project).filter(models.Project.id == project_id, models.Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # Check if file path already exists
    existing = crud.get_file_by_path(db, project_id=project_id, path=file.path)
    if existing:
        raise HTTPException(status_code=400, detail="File path already exists in this project")
        
    return crud.create_file(db=db, file=file, project_id=project_id)

@app.put("/api/files/{file_id}", response_model=schemas.FileResponse)
def save_file_content(file_id: int, file_update: schemas.FileUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Verify file ownership through project
    db_file = db.query(models.File).join(models.Project).filter(models.File.id == file_id, models.Project.owner_id == current_user.id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found or unauthorized")
        
    return crud.update_file_content(db, file_id=file_id, content=file_update.content)

@app.delete("/api/files/{file_id}")
def delete_file_record(file_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Verify file ownership through project
    db_file = db.query(models.File).join(models.Project).filter(models.File.id == file_id, models.Project.owner_id == current_user.id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found or unauthorized")
        
    crud.delete_file(db, file_id=file_id)
    return {"detail": "File deleted successfully"}

# --- Sandboxed Compiler / Code Runner API ---
@app.post("/api/sandbox/run", response_model=schemas.RunResponse)
def run_sandboxed_program(req: schemas.RunRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Run the user code
    result = sandbox.execute_code(req.code, req.language)
    
    # Track execution activity
    activity_title = f"Executed {req.language.upper()} code in Workspace"
    if result["status"] == "error":
        activity_title = f"Runtime Error in {req.language.upper()} script"
        
    crud.create_activity(db, activity_title, "Workspace", current_user.id)
    
    return result

# --- AI Chat Mentor API ---
@app.post("/api/ai/chat", response_model=schemas.ChatResponse)
def ask_ai_mentor(req: schemas.ChatRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Format history as needed
    history_dicts = [{"sender": c.sender, "text": c.text} for c in req.chat_history]
    
    # Process code query
    response_data = ai.generate_ai_response(
        message=req.message,
        active_file_name=req.active_file_name,
        active_file_content=req.active_file_content,
        chat_history=history_dicts
    )
    
    return response_data

# --- Mock Interview Endpoint ---
@app.post("/api/ai/interview-chat")
def conduct_interview_turn(payload: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    role = payload.get("role", "Backend Developer")
    chat_history = payload.get("chat_history", [])
    
    next_question = ai.generate_interview_question(role, chat_history)
    
    # If the interview has finished, it outputs feedback. We can automatically log it to test results!
    if " completes our technical session" in next_question or "feedback" in next_question.lower():
        # Parse score out of feedback if possible, or give a default mock test score
        score = 88
        crud.create_mock_test_result(
            db, 
            schemas.MockTestResultCreate(
                test_name=f"AI Mock Interview: {role}", 
                score=score, 
                total_questions=4, 
                category="Mock Interview"
            ),
            current_user.id
        )
        crud.create_activity(db, f"Completed AI Mock Interview ({role})", "Placement", current_user.id)
        
    return {"message": next_question}

# --- Dashboard API endpoints ---
@app.get("/api/dashboard/activities", response_model=List[schemas.ActivityResponse])
def get_recent_activity_logs(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return crud.get_user_activities(db, user_id=current_user.id)

@app.get("/api/dashboard/learning-path", response_model=List[schemas.LearningProgressResponse])
def get_personalized_learning_path(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return crud.get_user_learning_progress(db, user_id=current_user.id)

@app.get("/api/dashboard/mock-tests", response_model=List[schemas.MockTestResultResponse])
def get_user_assessment_scores(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return crud.get_user_mock_test_results(db, user_id=current_user.id)

@app.post("/api/dashboard/mock-tests", response_model=schemas.MockTestResultResponse)
def submit_new_test_result(result: schemas.MockTestResultCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    crud.create_activity(db, f"Attempted {result.test_name} ({result.category})", "Placement", current_user.id)
    return crud.create_mock_test_result(db, result=result, user_id=current_user.id)

@app.post("/api/dashboard/course-progress", response_model=schemas.UserResponse)
def record_learning_progress(payload: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    course_id = payload.get("course_id")
    topic_name = payload.get("topic_name", "Subtopic")
    if not course_id:
        raise HTTPException(status_code=400, detail="course_id is required")
    updated_user = crud.update_course_progress(db, current_user.id, course_id, topic_name)
    return updated_user

# --- Career Prep Endpoints ---
@app.get("/api/career/profile", response_model=schemas.ResumeFeedbackResponse)
def get_user_resume_and_feedback(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    profile = crud.get_career_profile(db, user_id=current_user.id)
    if not profile:
        # Default placeholder values
        return {
            "resume_text": "",
            "resume_feedback": "No resume uploaded yet. Paste your resume text in the field below to get immediate AI critique, skill gap analysis, and placement matching.",
            "target_role": "Backend Developer"
        }
    return {
        "resume_text": profile.resume_text or "",
        "resume_feedback": profile.resume_feedback or "",
        "target_role": profile.target_role or "Backend Developer"
    }

@app.post("/api/career/resume-critique", response_model=schemas.ResumeFeedbackResponse)
def generate_resume_critique(req: schemas.ResumeFeedbackRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Simulated AI resume feedback logic
    feedback = f"""### AI Resume Analysis for target role: **{req.target_role}**

**Strengths Identified:**
- Clear structure and concise formatting.
- Solid technical stack mentioned in experience.

**Critical Skill Gaps Identified:**
- Missing deployment containerization experience (Docker, Kubernetes).
- Needs deeper exposure to enterprise testing frameworks (JUnit for Java, PyTest for Python).
- System Design concepts are not explicitly demonstrated in projects.

**Recommended Steps for Placement Success:**
1. Complete the *System Design* and *Docker Containerization* tutorials in the SkillNex Learning Center.
2. Solve the *Caching & Database Design* coding challenges in the Mock Tests section.
3. Update your resume project descriptions to include database design details (e.g. database indexing, schema migration).
"""
    
    # Save to DB career profile
    crud.update_career_profile(
        db, 
        user_id=current_user.id, 
        resume_text=req.resume_text, 
        feedback=feedback, 
        target_role=req.target_role
    )
    
    # Log resume audit activity
    crud.create_activity(db, f"Submitted resume for AI feedback ({req.target_role})", "Placement", current_user.id)
    
    # Update courses completed or other simulated metrics
    user = db.query(models.User).filter(models.User.id == current_user.id).first()
    if user and user.coding_streak < 16:
        user.coding_streak += 1
        db.commit()

    return {
        "resume_text": req.resume_text,
        "resume_feedback": feedback,
        "target_role": req.target_role
    }
