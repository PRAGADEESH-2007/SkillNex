from sqlalchemy.orm import Session
import models
import schemas
import auth
import datetime

# --- User CRUD ---
def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed = auth.hash_password(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed,
        coding_streak=0,
        courses_completed=0,
        avg_assessment_score=0,
        ai_mentor_status="Active",
        dsa_progress=0,
        oop_progress=0,
        system_design_progress=0
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Seed new user data with initial 0 progress state
    seed_user_data(db, db_user.id)
    
    return db_user

# --- Project CRUD ---
def get_projects(db: Session, user_id: int):
    return db.query(models.Project).filter(models.Project.owner_id == user_id).all()

def create_project(db: Session, project: schemas.ProjectCreate, user_id: int):
    db_project = models.Project(name=project.name, owner_id=user_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

def delete_project(db: Session, project_id: int, user_id: int):
    db_project = db.query(models.Project).filter(models.Project.id == project_id, models.Project.owner_id == user_id).first()
    if db_project:
        db.delete(db_project)
        db.commit()
        return True
    return False

# --- File CRUD ---
def get_project_files(db: Session, project_id: int):
    return db.query(models.File).filter(models.File.project_id == project_id).all()

def get_file_by_path(db: Session, project_id: int, path: str):
    return db.query(models.File).filter(models.File.project_id == project_id, models.File.path == path).first()

def create_file(db: Session, file: schemas.FileCreate, project_id: int):
    db_file = models.File(
        name=file.name,
        path=file.path,
        content=file.content,
        language=file.language,
        project_id=project_id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return db_file

def update_file_content(db: Session, file_id: int, content: str):
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if db_file:
        db_file.content = content
        db_file.updated_at = datetime.datetime.utcnow()
        db.commit()
        db.refresh(db_file)
    return db_file

def delete_file(db: Session, file_id: int):
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if db_file:
        db.delete(db_file)
        db.commit()
        return True
    return False

# --- Dashboard & Activity CRUD ---
def get_user_activities(db: Session, user_id: int):
    return db.query(models.Activity).filter(models.Activity.user_id == user_id).order_by(models.Activity.timestamp.desc()).all()

def create_activity(db: Session, title: str, category: str, user_id: int):
    db_activity = models.Activity(title=title, category=category, user_id=user_id)
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    return db_activity

def get_user_learning_progress(db: Session, user_id: int):
    return db.query(models.LearningProgress).filter(models.LearningProgress.user_id == user_id).order_by(models.LearningProgress.sequence_order.asc()).all()

def get_user_mock_test_results(db: Session, user_id: int):
    return db.query(models.MockTestResult).filter(models.MockTestResult.user_id == user_id).order_by(models.MockTestResult.date_taken.desc()).all()

def create_mock_test_result(db: Session, result: schemas.MockTestResultCreate, user_id: int):
    db_result = models.MockTestResult(
        user_id=user_id,
        test_name=result.test_name,
        score=result.score,
        total_questions=result.total_questions,
        category=result.category
    )
    db.add(db_result)
    
    # Recalculate average assessment score
    results = db.query(models.MockTestResult).filter(models.MockTestResult.user_id == user_id).all()
    scores = [r.score for r in results] + [result.score]
    avg_score = int(sum(scores) / len(scores))
    
    # Update user average score
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user:
        user.avg_assessment_score = avg_score
        
    db.commit()
    db.refresh(db_result)
    return db_result

# --- Career CRUD ---
def get_career_profile(db: Session, user_id: int):
    return db.query(models.CareerProfile).filter(models.CareerProfile.user_id == user_id).first()

def update_career_profile(db: Session, user_id: int, resume_text: str, feedback: str, target_role: str):
    profile = db.query(models.CareerProfile).filter(models.CareerProfile.user_id == user_id).first()
    if not profile:
        profile = models.CareerProfile(user_id=user_id)
        db.add(profile)
    profile.resume_text = resume_text
    profile.resume_feedback = feedback
    profile.target_role = target_role
    db.commit()
    db.refresh(profile)
    return profile

# --- Database Seeder helper ---
def seed_user_data(db: Session, user_id: int):
    # 1. Seed Activities (Initial registration activity)
    db_act = models.Activity(title="Joined SkillNex Platform", category="Learning Center", user_id=user_id)
    db.add(db_act)

    # 2. Seed Learning Progress (Initially all nodes set to Uncompleted)
    learning_paths = [
        ("Python Fundamentals", "Uncompleted", 1),
        ("Python Fundamentals", "Uncompleted", 2),
        ("Java", "Uncompleted", 3),
        ("DSA", "Uncompleted", 4),
        ("System Design", "Uncompleted", 5),
        ("System Design", "Uncompleted", 6)
    ]
    for subject, status, order in learning_paths:
        db_lp = models.LearningProgress(user_id=user_id, subject=subject, status=status, sequence_order=order)
        db.add(db_lp)

def update_course_progress(db: Session, user_id: int, course_id: str, topic_name: str):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None
        
    totals = {
        "dsa": 5,
        "oop": 2,
        "system_design": 2
    }
    
    # 1. Update progress for specific course
    if course_id == "dsa":
        if user.dsa_progress < totals["dsa"]:
            user.dsa_progress += 1
    elif course_id == "oop":
        if user.oop_progress < totals["oop"]:
            user.oop_progress += 1
    elif course_id == "system_design":
        if user.system_design_progress < totals["system_design"]:
            user.system_design_progress += 1

    # 2. Increase active streak AFTER making progress
    user.coding_streak += 1

    # 3. Update completed courses metric
    completed_count = 0
    if user.dsa_progress >= totals["dsa"]:
        completed_count += 1
    if user.oop_progress >= totals["oop"]:
        completed_count += 1
    if user.system_design_progress >= totals["system_design"]:
        completed_count += 1
    user.courses_completed = completed_count

    # 4. Update LearningPath nodes from Uncompleted to Completed
    total_progress = user.dsa_progress + user.oop_progress + user.system_design_progress
    lps = db.query(models.LearningProgress).filter(models.LearningProgress.user_id == user_id).order_by(models.LearningProgress.sequence_order.asc()).all()
    for idx, lp in enumerate(lps):
        if idx < total_progress:
            lp.status = "Completed"

    # 5. Log Activity
    create_activity(db, f"Learned '{topic_name}' in {course_id.upper()}", "Learning Center", user_id)

    db.commit()
    db.refresh(user)
    return user

    # 4. Seed Career Profile
    db_cp = models.CareerProfile(
        user_id=user_id,
        resume_text="""JOHN DOE
Software Engineering Student

EXPERIENCE:
Freelance Web Developer (2025 - Present)
- Built interactive web apps using React.
- Wrote APIs in Python and Javascript.

EDUCATION:
B.S. in Computer Science
Graduating 2027

PROJECTS:
- Chat App: React + FastAPI
- Personal Library: Node + Express""",
        resume_feedback="""### Resume Feedback Summary

**Strengths:**
- Clear choice of technology stack (React, FastAPI, Node).
- Clean format and simple layout.

**Areas for Improvement:**
- **Project Detail:** Describe database integration or state management in projects.
- **Skill Gaps:** Include Docker, SQLite/PostgreSQL, and CI/CD concepts to target Junior Backend Developer roles.
- **Aptitude Practice:** Scores indicate solid problem solving, but data structure implementation can be faster. Keep practicing trees and graphs.

**Recommended Actions:**
1. Complete the "System Design" course module in the Learning Center.
2. Complete "Leetcode 75" equivalents in Mock Tests.
3. Incorporate SQLite/MongoDB in your portfolio projects.""",
        target_role="Junior Backend Developer (Python)"
    )
    db.add(db_cp)

    # 5. Create default IDE Project
    db_proj = models.Project(name="InterviewPrep_DSA", owner_id=user_id)
    db.add(db_proj)
    db.commit()
    db.refresh(db_proj)

    # 6. Seed Project Files
    files_to_seed = [
        {
            "name": "main.py",
            "path": "main.py",
            "language": "python",
            "content": """# InterviewPrep_DSA/main.py
# AI Coding Assistant Demonstration

def find_max_subarray_sum(nums):
    current_sum = 0
    max_sum = nums[0] if nums else 0
    
    # Bugged loop from screenshot demonstration
    # Note the infinite loop condition: current_sum is reset incorrectly,
    # causing logic flaws and infinite runtime loops if not bounded.
    for num in nums:
        current_sum = current_sum + num
        if current_sum < 0:
            current_sum = 0
            
        # Error simulation loop trigger:
        # If nums has values, let's trigger the infinite loop check
        while current_sum < 0:
            current_sum = -1 # Infinite loop when current_sum stays less than 0
            
    return max_sum

# Let's run a test array
test_array = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
print("Running find_max_subarray...")
result = find_max_subarray_sum(test_array)
print(f"Subarray Maximum Sum: {result}")
"""
        },
        {
            "name": "utils.py",
            "path": "utils.py",
            "language": "python",
            "content": """# Helper utilities for DSA calculations
import time

def measure_time(func, *args, **kwargs):
    start = time.time()
    result = func(*args, **kwargs)
    end = time.time()
    print(f"Execution took {(end - start)*1000:.2f}ms")
    return result
"""
        },
        {
            "name": "linked_list.cpp",
            "path": "linked_list.cpp",
            "language": "cpp",
            "content": """// Singly Linked List Implementation in C++
#include <iostream>

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(nullptr) {}
};

class LinkedList {
public:
    Node* head;
    LinkedList() : head(nullptr) {}
    
    void insert(int val) {
        Node* newNode = new Node(val);
        if (!head) {
            head = newNode;
            return;
        }
        Node* temp = head;
        while (temp->next) temp = temp->next;
        temp->next = newNode;
    }
};
"""
        },
        {
            "name": "LinkedList.java",
            "path": "LinkedList.java",
            "language": "java",
            "content": """// Linked List Node structure in Java
public class LinkedList {
    static class Node {
        int data;
        Node next;
        Node(int d) { data = d; next = null; }
    }
    
    private Node head;
    
    public void printList() {
        Node n = head;
        while (n != null) {
            System.out.print(n.data + " ");
            n = n.next;
        }
    }
}
"""
        },
        {
            "name": "Tree.cpp",
            "path": "Tree.cpp",
            "language": "cpp",
            "content": """// Binary Tree Traversal Algorithms in C++
#include <iostream>

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

void inorderTraversal(TreeNode* root) {
    if (root == nullptr) return;
    inorderTraversal(root->left);
    std::cout << root->val << " ";
    inorderTraversal(root->right);
}
"""
        },
        {
            "name": "Server.go",
            "path": "Server.go",
            "language": "go",
            "content": """package main

import (
    "fmt"
    "net/http"
)

func helloHandler(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "Welcome to SkillNex Microserver!")
}

func main() {
    http.HandleFunc("/", helloHandler)
    fmt.Println("Server starting on port 8080...")
    http.ListenAndServe(":8080", nil)
}
"""
        },
        {
            "name": "Web App.js",
            "path": "Web App.js",
            "language": "javascript",
            "content": "// Dynamic Javascript Component\nconsole.log('SkillNex Web Application module initialized.');"
        },
        {
            "name": "DataModel.sql",
            "path": "DataModel.sql",
            "language": "sql",
            "content": "-- SQL Database Schema\nCREATE TABLE IF NOT EXISTS users (\n    id SERIAL PRIMARY KEY,\n    username VARCHAR(50) UNIQUE NOT NULL,\n    email VARCHAR(100) UNIQUE NOT NULL\n);"
        },
        {
            "name": "config.php",
            "path": "config.php",
            "language": "php",
            "content": "<?php\n// Configuration Constants\ndefine('DB_HOST', 'localhost');\ndefine('DB_USER', 'skillnex_user');\n?>"
        },
        {
            "name": "Test.rb",
            "path": "Test.rb",
            "language": "ruby",
            "content": "# Ruby test runner\nputs 'Running automated tests...'\n"
        },
        {
            "name": "AlgoUtils.kt",
            "path": "AlgoUtils.kt",
            "language": "kotlin",
            "content": "// Kotlin Algorithm Helpers\nfun binarySearch(arr: IntArray, target: Int): Int {\n    return arr.binarySearch(target)\n}"
        }
    ]

    for file_info in files_to_seed:
        db_file = models.File(
            name=file_info["name"],
            path=file_info["path"],
            content=file_info["content"],
            language=file_info["language"],
            project_id=db_proj.id
        )
        db.add(db_file)

    db.commit()
