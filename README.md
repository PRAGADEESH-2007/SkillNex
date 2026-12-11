# SkillNex: AI-Powered Multi-Language Programming, Learning, and Career Development Platform

SkillNex is a unified cloud-based developer hub that combines a multi-language compiler IDE, an interactive AI Coding Assistant, a structured computer science curriculum learning center, assessment exams, and career resume analyzers.

This is a complete **production-grade Full-Stack implementation** featuring:
- **Frontend:** React.js, Vite, Vanilla CSS design tokens (glassmorphism, radial glow fields, animations), and Lucide developer icons.
- **Backend:** Python FastAPI, Uvicorn, child-process sandboxed execution engine, and custom AI chat/interviewer models.
- **Database:** SQLite (integrated via SQLAlchemy ORM) with an automatic seeder that preloads profile metrics, learning path nodes, mock test radar values, and file structures upon signup.

---

## 🛠️ Quick Start & Installation

### 1. Backend Service Setup (FastAPI)
Verify that you have Python 3.8+ installed.

```bash
# Navigate to the workspace (if not already inside)
cd SkillNex

# Install necessary python modules
pip install fastapi uvicorn sqlalchemy pyjwt passlib python-multipart bcrypt

# Launch the FastAPI Uvicorn server
cd backend
uvicorn main:app --reload
```
The backend API server will spin up on **`http://localhost:8000`**. You can inspect the interactive Swagger API documentation at `http://localhost:8000/docs`.

### 2. Frontend Application Setup (React + Vite)
Verify that you have Node.js 18+ installed.

```bash
# In a new terminal window, navigate to the frontend root directory
cd SkillNex

# Install npm packages
npm install

# Start the Vite development server
npm run dev
```
The React frontend application will launch on **`http://localhost:5173`**.

---

## 🔑 Login & Seeding Details
To showcase the full capabilities of SkillNex without manual data entry, you can either:
1. **Sign In with Demo Account:**
   - **Username:** `admin` (or `admin@skillnex.com`)
   - **Password:** `password`
   - *This account is pre-linked to pre-computed dashboards, coding metrics, and active IDE project files.*

2. **Register a New Account:**
   - Click **Sign Up** on the login screen.
   - Enter a new username, email, and password.
   - Upon registration, the database **automatically seeds** a custom project folder (`InterviewPrep_DSA` containing Python, C++, Java, JS, Go, and SQL files), learning milestones, recent timelines, and mock assessment metrics so that the new account is fully functional out of the box!

---

## 🚀 Key Features Walkthrough

### 1. Integrated Developer Environment (IDE)
- Select files from the project tree to display in the editor.
- Select your target runtime language (Python, C++, Java, Javascript, Go, SQL).
- Write custom code or test files.
- Click **Run** to execute code safely in the sandbox:
  - If you run `main.py` (which contains the infinite loop bug from the demonstration), the execution engine triggers a timeout, safely terminates the process, and outputs the exact error diagnostic in the console.

### 2. SkillNex AI Assistant Chat
- Interact with the AI Mentor in the right-hand panel.
- Ask questions about the current active file's code.
- If the AI detects a bug (such as the infinite loop in `main.py`), it explains the problem and returns a **"Apply AI Recommended Code Fix"** button.
- Clicking the button automatically modifies the code in the editor to resolve the issue!

### 3. Concept Learning Center
- Expand topics under Data Structures & Algorithms, OOP, or System Design.
- Take interactive concept quizzes.
- Correct quiz answers are logged in the database and update your assessment scores dynamically.

### 4. Mock Assessments & AI Mock Interviews
- Start aptitude or MCQ tests.
- Select a target job role and start an **AI-Powered Mock Interview**:
  - The AI interviewer conducts a turn-based technical interview.
  - At the end of the session, the AI evaluates your candidate profile and writes detailed feedback directly to the database.

### 5. Career Prep Resume Analyzer
- Paste your resume content and select a target career path.
- The AI criticizes your CV, identifies key technology gaps (e.g. missing Docker or System Design experience), and outlines a roadmap of learning modules to help you bridge the gap.
