import React, { useState, useEffect } from 'react';
import { Briefcase, FileText, CheckCircle, TrendingUp, AlertCircle, Sparkles } from 'lucide-react';

export default function CareerPrep() {
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Junior Backend Developer (Python)');
  const [feedback, setFeedback] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const fetchResumeProfile = async () => {
    const token = localStorage.getItem('skillnex_token');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:8000/api/career/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setResumeText(data.resume_text);
        setFeedback(data.resume_feedback);
        setTargetRole(data.target_role);
      }
    } catch (e) {
      console.warn('Backend offline, loaded local demo resume values.', e);
    }
  };

  useEffect(() => {
    fetchResumeProfile();
  }, []);

  const analyzeResume = async (e) => {
    e.preventDefault();
    if (!resumeText.trim() || analyzing) return;
    setAnalyzing(true);
    setFeedback('');

    const token = localStorage.getItem('skillnex_token');
    const baseUrl = 'http://localhost:8000';

    try {
      if (token) {
        const res = await fetch(`${baseUrl}/api/career/resume-critique`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            resume_text: resumeText,
            target_role: targetRole
          })
        });
        const data = await res.json();
        setFeedback(data.resume_feedback);
      } else {
        // Fallback simulation
        setTimeout(() => {
          setFeedback(`### AI Resume Analysis for target role: **${targetRole}**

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
3. Update your resume project descriptions to include database design details (e.g. database indexing, schema migration).`);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setFeedback('Failed to generate resume feedback. Please check API server availability.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="page-container">
      <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '6px' }}>Career Preparation & Placement</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>
        Incorporate AI critiques to tailor your resume, track career placement requirements, and analyze skill gaps.
      </p>

      <div className="dashboard-grid">
        {/* Left: Resume Submission */}
        <div className="dashboard-left-col">
          <div className="panel">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} style={{ color: 'var(--accent-blue)' }} /> AI Resume Analyzer & Critique
            </h3>
            
            <form onSubmit={analyzeResume} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Target Career Role</label>
                <select
                  style={{ background: 'rgba(1, 6, 18, 0.5)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                >
                  <option value="Junior Backend Developer (Python)">Junior Backend Developer (Python)</option>
                  <option value="Junior Frontend Developer (React)">Junior Frontend Developer (React)</option>
                  <option value="Junior DevOps Engineer">Junior DevOps Engineer</option>
                  <option value="Associate Data Engineer">Associate Data Engineer</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Paste Resume Text Content</label>
                <textarea
                  style={{ background: 'rgba(1, 6, 18, 0.45)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '14px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', minHeight: '180px', resize: 'vertical', fontFamily: 'inherit' }}
                  placeholder="Paste your education, experience, and project descriptions here to analyze gaps..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} disabled={analyzing}>
                <Sparkles size={16} /> {analyzing ? 'ANALYZING PROFILE GAPS...' : 'ANALYZE RESUME SKILL GAPS'}
              </button>
            </form>
          </div>

          {feedback && (
            <div className="panel" style={{ border: '1px solid rgba(0, 230, 118, 0.25)' }}>
              <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)' }}>
                <Sparkles size={18} /> AI Mentor Feedback Report
              </h3>
              
              <div 
                style={{ 
                  color: 'var(--text-secondary)', 
                  fontSize: '0.92rem', 
                  lineHeight: '1.6', 
                  whiteSpace: 'pre-line',
                  marginTop: '10px' 
                }}
              >
                {feedback}
              </div>
            </div>
          )}
        </div>

        {/* Right: Gaps Dashboard */}
        <div className="dashboard-right-col">
          <div className="panel">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={20} style={{ color: 'var(--accent-blue)' }} /> Placement Roadmap
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{ color: 'var(--accent-green)', padding: '6px', background: 'rgba(0, 230, 118, 0.1)', borderRadius: '6px' }}>
                  <CheckCircle size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Solve 10+ Coding Challenges</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Complete sorting, dynamic programming, and binary search coding assignments.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{ color: 'var(--accent-orange)', padding: '6px', background: 'rgba(255, 145, 0, 0.1)', borderRadius: '6px' }}>
                  <TrendingUp size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Pass Aptitude mock examinations</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verify problem-solving abilities on placement quantitative and logical checks.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{ color: 'var(--text-muted)', padding: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                  <AlertCircle size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Docker & Containerization Study</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Review and compile applications with Docker container frameworks.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
