from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# --- Authentication Schemas ---
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    coding_streak: int
    courses_completed: int
    avg_assessment_score: int
    ai_mentor_status: str
    dsa_progress: int
    oop_progress: int
    system_design_progress: int

    class Config:
        from_attributes = True

# --- File and Project Schemas ---
class FileCreate(BaseModel):
    name: str
    path: str
    content: str
    language: str

class FileResponse(BaseModel):
    id: int
    name: str
    path: str
    content: str
    language: str
    project_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class FileUpdate(BaseModel):
    content: str

class ProjectCreate(BaseModel):
    name: str

class ProjectResponse(BaseModel):
    id: int
    name: str
    owner_id: int
    created_at: datetime
    files: List[FileResponse] = []

    class Config:
        from_attributes = True

# --- Code Running Schemas ---
class RunRequest(BaseModel):
    code: str
    language: str

class RunResponse(BaseModel):
    status: str  # "success" or "error" or "timeout"
    stdout: str
    stderr: str
    execution_time: float

# --- AI Chat Schemas ---
class ChatMessage(BaseModel):
    sender: str  # "user" or "ai"
    text: str

class ChatRequest(BaseModel):
    message: str
    active_file_name: Optional[str] = None
    active_file_content: Optional[str] = None
    chat_history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    message: str
    suggested_fix: Optional[str] = None

# --- Dashboard & Progress Schemas ---
class ActivityResponse(BaseModel):
    id: int
    title: str
    category: str
    timestamp: datetime

    class Config:
        from_attributes = True

class LearningProgressResponse(BaseModel):
    id: int
    subject: str
    status: str
    sequence_order: int

    class Config:
        from_attributes = True

class MockTestResultCreate(BaseModel):
    test_name: str
    score: int
    total_questions: int
    category: str

class MockTestResultResponse(BaseModel):
    id: int
    test_name: str
    score: int
    total_questions: int
    category: str
    date_taken: datetime

    class Config:
        from_attributes = True

# --- Career Schemas ---
class ResumeFeedbackRequest(BaseModel):
    resume_text: str
    target_role: Optional[str] = "Backend Developer"

class ResumeFeedbackResponse(BaseModel):
    resume_text: str
    resume_feedback: str
    target_role: str
