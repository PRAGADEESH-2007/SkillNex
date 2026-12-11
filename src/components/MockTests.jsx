import React, { useState, useEffect, useRef } from 'react';
import { ClipboardCheck, Sparkles, Send, User, Cpu, Award } from 'lucide-react';

export default function MockTests() {
  const [activeInterview, setActiveInterview] = useState(false);
  const [targetRole, setTargetRole] = useState('Backend Developer');
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [testSelected, setTestSelected] = useState(null);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [interviewHistory]);

  const startInterview = async () => {
    setActiveInterview(true);
    setLoading(true);
    setInterviewHistory([]);

    const token = localStorage.getItem('skillnex_token');
    const baseUrl = 'http://localhost:8000';

    try {
      if (token) {
        const res = await fetch(`${baseUrl}/api/ai/interview-chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ role: targetRole, chat_history: [] })
        });
        const data = await res.json();
        setInterviewHistory([{ sender: 'ai', text: data.message }]);
      } else {
        // Mock fallback
        setInterviewHistory([
          {
            sender: 'ai',
            text: `Welcome to your SkillNex AI Technical Mock Interview for the **${targetRole}** position. Let's start with a brief introduction. Could you tell me about yourself and your experience with programming languages?`
          }
        ]);
      }
    } catch (e) {
      console.warn(e);
      setInterviewHistory([
        {
          sender: 'ai',
          text: `Welcome to your SkillNex AI Technical Mock Interview for the **${targetRole}** position. Let's start with a brief introduction. Could you tell me about yourself and your experience with programming languages?`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendAnswer = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userAns = chatInput;
    setChatInput('');
    
    const newHistory = [...interviewHistory, { sender: 'user', text: userAns }];
    setInterviewHistory(newHistory);
    setLoading(true);

    const token = localStorage.getItem('skillnex_token');
    const baseUrl = 'http://localhost:8000';

    try {
      if (token) {
        const res = await fetch(`${baseUrl}/api/ai/interview-chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            role: targetRole,
            chat_history: newHistory
          })
        });
        const data = await res.json();
        setInterviewHistory(prev => [...prev, { sender: 'ai', text: data.message }]);
      } else {
        // Local simulation turn-based questions
        setTimeout(() => {
          const turnCount = interviewHistory.filter(h => h.sender === 'user').length + 1;
          let nextMsg = '';
          if (turnCount === 1) {
            nextMsg = 'Great. Let\'s dive into some technical questions. In a high-traffic production application, what are the key differences between SQL (e.g., PostgreSQL) and NoSQL (e.g., MongoDB) databases, and how do you decide which one to use?';
          } else if (turnCount === 2) {
            nextMsg = 'Good explanation. Suppose you need to implement a system that tracks the top 100 most frequent search terms in real-time. Which data structures would you select to ensure optimal search and insert operations?';
          } else if (turnCount === 3) {
            nextMsg = 'Thank you! That completes our technical session. Based on your answers, here is my feedback:\n\n- **Technical Knowledge:** Strong understanding of databases and data structures (88/100).\n- **Communication:** Clear and structured explanations (85/100).\n- **Core Language Concepts:** Good grasp of Python internals.\n\n**Areas to improve:** Read more about Heap and Trie optimizations for frequency counters.\n\nI have logged this mock interview in your dashboard under average assessment scores!';
          }
          setInterviewHistory(prev => [...prev, { sender: 'ai', text: nextMsg }]);
        }, 1000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMCQSubmit = (score, testName) => {
    alert(`Test submitted! You scored: ${score}%`);
    setTestSelected(null);

    const token = localStorage.getItem('skillnex_token');
    if (token) {
      fetch('http://localhost:8000/api/dashboard/mock-tests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          test_name: testName,
          score: score,
          total_questions: 10,
          category: 'Technical MCQ'
        })
      }).catch(e => console.warn(e));
    }
  };

  return (
    <div className="page-container">
      {!activeInterview ? (
        <>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '6px' }}>Mock Test & Assessment Module</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>
            Evaluate your skills with custom MCQs, aptitude tests, and real-time AI-powered placement mock interviews.
          </p>

          <div className="dashboard-grid">
            {/* Left Col: Assessments List */}
            <div className="dashboard-left-col">
              <div className="panel">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ClipboardCheck size={20} style={{ color: 'var(--accent-blue)' }} /> Available Placements Assessments
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '14px' }}>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>Amazon SDE Mock Exam</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>10 Technical MCQs + 1 Coding Challenge | 30 Mins</span>
                    </div>
                    <button className="btn-primary" onClick={() => setTestSelected('amazon')}>Start Test</button>
                  </div>

                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>Quantitative Aptitude Test</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>30 Aptitude & Logic Questions | 45 Mins</span>
                    </div>
                    <button className="btn-outline" onClick={() => setTestSelected('aptitude')}>Start Test</button>
                  </div>
                </div>
              </div>

              {testSelected && (
                <div className="panel" style={{ border: '1px solid var(--accent-blue)' }}>
                  <h3 className="panel-title">Active Test: {testSelected === 'amazon' ? 'Amazon SDE Mock Exam' : 'Quantitative Aptitude Test'}</h3>
                  <p style={{ fontSize: '0.9rem', marginBottom: '14px' }}>Please answer the concept check question below to complete the test.</p>
                  <div style={{ padding: '14px', background: 'rgba(0,0,0,0.15)', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '16px' }}>
                    {testSelected === 'amazon' 
                      ? "In SQL, what is the key difference between a LEFT JOIN and an INNER JOIN?"
                      : "A train running at the speed of 60 km/hr crosses a 200m long platform in 15 seconds. What is the length of the train?"
                    }
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn-primary" onClick={() => handleMCQSubmit(90, testSelected === 'amazon' ? 'Amazon SDE Mock Exam' : 'Quantitative Aptitude Test')}>
                      Submit Answer (90% Score)
                    </button>
                    <button className="btn-outline" onClick={() => setTestSelected(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: AI Mock Interview Banner */}
            <div className="dashboard-right-col">
              <div className="panel" style={{ border: '1px solid rgba(0, 127, 255, 0.25)', background: 'radial-gradient(circle at 100% 0%, rgba(0,127,255,0.1) 0%, rgba(0,0,0,0) 80%)' }}>
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} style={{ color: 'var(--accent-blue)' }} /> AI-Powered Mock Interviews
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                  Practice behavioral and core computer science technical interviews. Receive feedback, scoring reports, and visual improvement insights.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Select Target Role</label>
                  <select 
                    style={{ background: 'rgba(1, 6, 18, 0.5)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  >
                    <option value="Backend Developer">Backend Developer (Python/FastAPI)</option>
                    <option value="Frontend Developer">Frontend Developer (React.js)</option>
                    <option value="Full Stack Developer">Full Stack Developer (Next.js)</option>
                  </select>
                </div>

                <button className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={startInterview}>
                  Start AI Interview
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="ide-container" style={{ gridTemplateColumns: '1fr', height: 'calc(100vh - 120px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Interview Simulator Interface */}
          <div className="ide-chat-panel" style={{ borderLeft: 'none' }}>
            <div className="chat-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} style={{ color: 'var(--accent-blue)' }} /> SkillNex AI Interviewer ({targetRole})
              </span>
              <button className="btn-outline" style={{ padding: '3px 8px', fontSize: '0.8rem' }} onClick={() => setActiveInterview(false)}>
                Quit Interview
              </button>
            </div>

            <div className="chat-history" style={{ padding: '24px 100px' }}>
              {interviewHistory.map((chat, idx) => (
                <div key={idx} className={`chat-message ${chat.sender}`} style={{ maxWidth: '75%' }}>
                  <div className="chat-message-sender">
                    {chat.sender === 'ai' ? 'SKILLNEX INTERVIEWER' : 'CANDIDATE (YOU)'}
                  </div>
                  <div className="chat-message-text" style={{ whiteSpace: 'pre-line' }}>
                    {chat.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-message ai">
                  <div className="chat-message-sender">SKILLNEX INTERVIEWER</div>
                  <div className="chat-message-text">Evaluating response elements...</div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form className="chat-input-area" style={{ padding: '16px 100px' }} onSubmit={sendAnswer}>
              <input
                type="text"
                className="chat-input"
                placeholder="Type your answer here..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="chat-send-btn" disabled={loading}>
                <Send size={16} style={{ color: '#fff' }} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
