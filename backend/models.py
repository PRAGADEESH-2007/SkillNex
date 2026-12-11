from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Custom dashboard statistics
    coding_streak = Column(Integer, default=0)
    courses_completed = Column(Integer, default=0)
    avg_assessment_score = Column(Integer, default=0)
    ai_mentor_status = Column(String, default="Active")
    dsa_progress = Column(Integer, default=0)
    oop_progress = Column(Integer, default=0)
    system_design_progress = Column(Integer, default=0)

    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan")
    activities = relationship("Activity", back_populates="user", cascade="all, delete-orphan")
    learning_progress = relationship("LearningProgress", back_populates="user", cascade="all, delete-orphan")
    test_results = relationship("MockTestResult", back_populates="user", cascade="all, delete-orphan")
    career_profile = relationship("CareerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="projects")
    files = relationship("File", back_populates="project", cascade="all, delete-orphan")

class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    path = Column(String)  # Relative to project directory structure
    content = Column(Text, default="")
    language = Column(String)
    project_id = Column(Integer, ForeignKey("projects.id"))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="files")

class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    category = Column(String)  # Workspace, Learning Center, Placement, etc.
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    user_id = Column(Integer, ForeignKey("users.id"))

    user = relationship("User", back_populates="activities")

class LearningProgress(Base):
    __tablename__ = "learning_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    subject = Column(String)  # e.g., Python Fundamentals, Java, DSA, System Design
    status = Column(String)   # Completed, In Progress, Uncompleted
    sequence_order = Column(Integer)  # To construct the learning path chart in order

    user = relationship("User", back_populates="learning_progress")

class MockTestResult(Base):
    __tablename__ = "mock_test_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    test_name = Column(String)
    score = Column(Integer)  # Percentage score
    total_questions = Column(Integer)
    category = Column(String)  # Technical MCQ, Coding Challenges, Mock Interview, Aptitude
    date_taken = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="test_results")

class CareerProfile(Base):
    __tablename__ = "career_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    resume_text = Column(Text, nullable=True)
    resume_feedback = Column(Text, nullable=True)
    target_role = Column(String, default="Backend Developer")

    user = relationship("User", back_populates="career_profile")
