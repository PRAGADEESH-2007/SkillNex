import React, { useState, useEffect } from 'react';
import { Flame, BookOpen, Award, CheckCircle, Lightbulb, ChevronDown, Activity, ArrowRight, Brain } from 'lucide-react';

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    codingStreak: 0,
    coursesCompleted: 0,
    avgScore: 0,
    mentorStatus: 'Active',
  });
  const [learningPath, setLearningPath] = useState([
    { id: 1, subject: 'Python Fundamentals', status: 'Uncompleted', sequence_order: 1 },
    { id: 2, subject: 'Python Fundamentals', status: 'Uncompleted', sequence_order: 2 },
    { id: 3, subject: 'Java', status: 'Uncompleted', sequence_order: 3 },
    { id: 4, subject: 'DSA', status: 'Uncompleted', sequence_order: 4 },
    { id: 5, subject: 'System Design', status: 'Uncompleted', sequence_order: 5 },
    { id: 6, subject: 'System Design', status: 'Uncompleted', sequence_order: 6 },
  ]);
  const [activities, setActivities] = useState([]);
  const [careerProfile, setCareerProfile] = useState({
    targetRole: 'Junior Backend Developer (Python)',
  });
  const [tooltip, setTooltip] = useState({ visible: false, text: '', x: 0, y: 0 });

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('skillnex_token');
    if (!token) return;

    const headers = { 'Authorization': `Bearer ${token}` };
    const baseUrl = 'http://localhost:8000';

    try {
      // Fetch User Stats
      const userRes = await fetch(`${baseUrl}/api/auth/me`, { headers });
      if (userRes.ok) {
        const userData = await userRes.json();
        setMetrics({
          codingStreak: userData.coding_streak,
          coursesCompleted: userData.courses_completed,
          avgScore: userData.avg_assessment_score,
          mentorStatus: userData.ai_mentor_status,
        });
      }

      // Fetch Learning Path
      const pathRes = await fetch(`${baseUrl}/api/dashboard/learning-path`, { headers });
      if (pathRes.ok) {
        const pathData = await pathRes.json();
        if (pathData.length > 0) setLearningPath(pathData);
      }

      // Fetch Recent Activities
      const actRes = await fetch(`${baseUrl}/api/dashboard/activities`, { headers });
      if (actRes.ok) {
        const actData = await actRes.json();
        if (actData.length > 0) setActivities(actData);
      }

      // Fetch Career Profile
      const careerRes = await fetch(`${baseUrl}/api/career/profile`, { headers });
      if (careerRes.ok) {
        const careerData = await careerRes.json();
        setCareerProfile({ targetRole: careerData.target_role });
      }
    } catch (err) {
      console.warn('Backend not running, displaying loaded default dashboard metrics.', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Poll every 8 seconds for dashboard activity updates
    const interval = setInterval(fetchDashboardData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Personalized Learning Path Coordinates calculation
  // We draw 6 nodes on an SVG canvas width 600, height 120
  const getNodeCoords = (index, total) => {
    const spacing = 500 / (total - 1);
    const x = 50 + index * spacing;
    // Curved wave path: sine wave shape
    const y = 80 - Math.sin((index / (total - 1)) * Math.PI * 2.5) * 35;
    return { x, y };
  };

  // Build the wave path line string
  const getPathD = () => {
    let d = '';
    learningPath.forEach((node, idx) => {
      const { x, y } = getNodeCoords(idx, learningPath.length);
      if (idx === 0) {
        d += `M ${x} ${y}`;
      } else {
        // Curve fit
        const prev = getNodeCoords(idx - 1, learningPath.length);
        const cpX1 = prev.x + (x - prev.x) / 2;
        const cpY1 = prev.y;
        const cpX2 = prev.x + (x - prev.x) / 2;
        const cpY2 = y;
        d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`;
      }
    });
    return d;
  };

  // SVG Radar Chart Configuration
  // 5 axes: Technical MCQ, Coding Challenges, Mock Interview, Aptitude, Mock Interview
  const radarAxes = [
    'Technical MCQ',
    'Coding Challenges',
    'Mock Interview',
    'Aptitude',
    'Mock Interview',
  ];
  
  // Custom score coordinates for the radar chart
  const userScores = [85, 92, 75, 85, 88]; 
  const radarCenter = { x: 120, y: 110 };
  const radarRadius = 80;

  const getRadarPointCoords = (index, score) => {
    const angle = (Math.PI * 2 / 5) * index - Math.PI / 2; // offset by 90deg to start at top
    const radius = (score / 100) * radarRadius;
    const x = radarCenter.x + radius * Math.cos(angle);
    const y = radarCenter.y + radius * Math.sin(angle);
    return { x, y };
  };

  // Get polygon string for scores
  const getRadarPolygonPoints = () => {
    return userScores
      .map((score, idx) => {
        const { x, y } = getRadarPointCoords(idx, score);
        return `${x},${y}`;
      })
      .join(' ');
  };

  // Grid line paths for radar chart backdrops
  const getRadarWebGrid = (scale) => {
    return radarAxes
      .map((_, idx) => {
        const angle = (Math.PI * 2 / 5) * idx - Math.PI / 2;
        const x = radarCenter.x + (scale * radarRadius) * Math.cos(angle);
        const y = radarCenter.y + (scale * radarRadius) * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(' ');
  };

  return (
    <div className="page-container">
      {/* Metrics Section */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-wrapper">
            <Flame size={22} fill="currentColor" />
          </div>
          <div className="metric-info">
            <span className="metric-label">Coding Streak</span>
            <span className="metric-value">
              {metrics.codingStreak} Days <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper">
            <BookOpen size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Courses Completed</span>
            <span className="metric-value">
              {metrics.coursesCompleted} <CheckCircle size={14} className="metric-status-check" />
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper">
            <Award size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Avg. Assessment Score</span>
            <span className="metric-value">
              {metrics.avgScore}% <CheckCircle size={14} className="metric-status-check" />
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper">
            <Lightbulb size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">AI Mentor Status</span>
            <span className="metric-value" style={{ color: 'var(--accent-green)' }}>
              {metrics.mentorStatus} <CheckCircle size={14} className="metric-status-check" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Path and Radar on Left, Career recommendations + Activity on Right */}
      <div className="dashboard-grid">
        <div className="dashboard-left-col">
          {/* Personalized Learning Path Widget */}
          <div className="panel">
            <div className="panel-title">
              <div>
                Your Personalized Learning Path
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 400, marginTop: '4px' }}>
                  Your progress has unlocked more advanced topics.
                </div>
              </div>
              <button className="btn-outline" style={{ padding: '4px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Upcoming <ChevronDown size={12} />
              </button>
            </div>
            
            <div className="learning-path-svg-wrapper">
              <svg width="100%" height="100%" viewBox="0 0 600 150" preserveAspectRatio="xMidYMid meet">
                {/* Drawing connecting wavy path line */}
                <path
                  d={getPathD()}
                  fill="none"
                  stroke="rgba(0, 127, 255, 0.25)"
                  strokeWidth="4"
                />
                
                {/* Wavy glowing progress line for completed sections */}
                <path
                  d={getPathD()}
                  fill="none"
                  stroke="url(#pathGlowGrad)"
                  strokeWidth="3"
                  strokeDasharray="200"
                  strokeDashoffset="35"
                />

                <defs>
                  <linearGradient id="pathGlowGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--accent-blue)" />
                    <stop offset="80%" stopColor="var(--accent-blue)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.1)" />
                  </linearGradient>
                  
                  <filter id="nodeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Nodes rendering */}
                {learningPath.map((node, index) => {
                  const { x, y } = getNodeCoords(index, learningPath.length);
                  const isCompleted = node.status === 'Completed';
                  const strokeColor = isCompleted ? 'var(--accent-green)' : 'var(--text-muted)';
                  const fillColor = isCompleted ? 'rgba(0, 230, 118, 0.2)' : 'rgba(98, 120, 150, 0.1)';

                  return (
                    <g
                      key={node.id}
                      className="learning-path-node"
                      onMouseEnter={(e) => {
                        const bounds = e.currentTarget.getBoundingClientRect();
                        setTooltip({
                          visible: true,
                          text: `${node.subject} (${node.status})`,
                          x: x,
                          y: y - 25,
                        });
                      }}
                      onMouseLeave={() => setTooltip({ ...tooltip, visible: false })}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r="8"
                        fill="#020917"
                        stroke={strokeColor}
                        strokeWidth="3"
                        filter={isCompleted ? "url(#nodeGlow)" : ""}
                      />
                      
                      {isCompleted && (
                        <circle
                          cx={x}
                          cy={y}
                          r="3"
                          fill="var(--accent-green)"
                        />
                      )}
                      
                      {/* Node Text labels */}
                      <text
                        x={x}
                        y={y + 24}
                        fill={isCompleted ? 'var(--text-primary)' : 'var(--text-muted)'}
                        fontSize="9.5"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {node.subject.split(' ')[0]}
                      </text>
                      
                      <text
                        x={x}
                        y={y + 35}
                        fill="var(--text-muted)"
                        fontSize="8.5"
                        textAnchor="middle"
                      >
                        {isCompleted ? 'Completed' : 'Locked'}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Path Node Tooltip */}
              {tooltip.visible && (
                <div 
                  className="learning-path-tooltip"
                  style={{ left: `${tooltip.x}%`, top: `${tooltip.y}px`, transform: 'translateX(-50%)' }}
                >
                  {tooltip.text}
                </div>
              )}
            </div>
          </div>

          {/* Performance Radar Chart Panel */}
          <div className="panel">
            <h2 className="panel-title">Mock Test Performance</h2>
            <div className="radar-chart-container">
              <svg width="260" height="220" style={{ overflow: 'visible' }}>
                {/* Concentric grids */}
                <polygon points={getRadarWebGrid(0.2)} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <polygon points={getRadarWebGrid(0.4)} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <polygon points={getRadarWebGrid(0.6)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <polygon points={getRadarWebGrid(0.8)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <polygon points={getRadarWebGrid(1.0)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

                {/* Radar axis lines */}
                {radarAxes.map((_, idx) => {
                  const angle = (Math.PI * 2 / 5) * idx - Math.PI / 2;
                  const edgeX = radarCenter.x + radarRadius * Math.cos(angle);
                  const edgeY = radarCenter.y + radarRadius * Math.sin(angle);
                  return (
                    <line
                      key={idx}
                      x1={radarCenter.x}
                      y1={radarCenter.y}
                      x2={edgeX}
                      y2={edgeY}
                      stroke="rgba(255,255,255,0.07)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Filled Performance Polygon */}
                <polygon
                  points={getRadarPolygonPoints()}
                  fill="rgba(0, 127, 255, 0.2)"
                  stroke="var(--accent-blue)"
                  strokeWidth="2"
                  filter="url(#nodeGlow)"
                />

                {/* Data Points */}
                {userScores.map((score, idx) => {
                  const { x, y } = getRadarPointCoords(idx, score);
                  return (
                    <g key={idx}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        fill="var(--accent-blue)"
                        stroke="#fff"
                        strokeWidth="1"
                      />
                      {/* Score values popup labels */}
                      <text
                        x={x}
                        y={y - 8}
                        fill="#fff"
                        fontSize="8.5"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {score}%
                      </text>
                    </g>
                  );
                })}

                {/* Text Axis Labels */}
                {radarAxes.map((axis, idx) => {
                  const angle = (Math.PI * 2 / 5) * idx - Math.PI / 2;
                  const labelRadius = radarRadius + 22;
                  const x = radarCenter.x + labelRadius * Math.cos(angle);
                  const y = radarCenter.y + labelRadius * Math.sin(angle);
                  let textAnchor = 'middle';
                  if (Math.cos(angle) > 0.1) textAnchor = 'start';
                  if (Math.cos(angle) < -0.1) textAnchor = 'end';

                  return (
                    <text
                      key={idx}
                      x={x}
                      y={y + 3}
                      fill="var(--text-secondary)"
                      fontSize="9.5"
                      fontWeight="500"
                      textAnchor={textAnchor}
                    >
                      {axis}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        <div className="dashboard-right-col">
          {/* AI Career Recommendations */}
          <div className="panel">
            <h2 className="panel-title">
              AI Career Recommendations
              <Brain size={18} style={{ color: 'var(--accent-blue)' }} />
            </h2>
            <div className="recommendations-list">
              <div className="rec-card">
                <div className="rec-role">Junior Backend Developer (Python)</div>
                <div className="rec-gaps-label">Relevant Skill Gaps:</div>
                <div className="rec-gaps">Python Backend Developer</div>
              </div>
              <div className="rec-card">
                <div className="rec-role">Junior Backend Developer (Python)</div>
                <div className="rec-gaps-label">Relevant Skill Gaps:</div>
                <div className="rec-gaps">Python-Backend Basic Developer</div>
              </div>
              <div className="rec-card">
                <div className="rec-role">Junior Romenand Developer (Python)</div>
                <div className="rec-gaps-label">Relevant Skill Gaps:</div>
                <div className="rec-gaps">Python Backend Developer</div>
              </div>
              <div className="rec-card">
                <div className="rec-role">Amaonond Developer (Potchend)</div>
                <div className="rec-gaps-label">Relevant Skill Gaps:</div>
                <div className="rec-gaps">Python backend developer</div>
              </div>
            </div>
          </div>

          {/* Recent Activity timeline */}
          <div className="panel">
            <div className="panel-title">
              Recent Activity
              <button className="btn-outline" style={{ padding: '3px 8px', fontSize: '0.8rem' }} onClick={() => alert('Viewing full activity logs')}>
                View All
              </button>
            </div>
            <div className="activity-list">
              {activities.length === 0 ? (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '12px 0' }}>
                  No recent activity logged yet. Start learning to record progress!
                </div>
              ) : (
                activities.map((act) => {
                  const isWorkspace = act.category === 'Workspace';
                  const isLearning = act.category === 'Learning Center';
                  
                  let dotClass = 'activity-dot';
                  if (isWorkspace) dotClass += ' workspace';
                  if (isLearning) dotClass += ' completed';
                  if (act.category === 'Placement') dotClass += ' placement';

                  return (
                    <div key={act.id || act.title} className="activity-item">
                      <div className={dotClass} />
                      <div className="activity-details">
                        <span className="activity-text">{act.title}</span>
                        <span className="activity-meta">{act.category}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
