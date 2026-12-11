import React, { useState, useEffect } from 'react';
import { BookOpen, Award, ArrowRight, CheckCircle, HelpCircle, Code, Check } from 'lucide-react';

export default function LearningCenter() {
  const [activeCourse, setActiveCourse] = useState(null);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [quizScore, setQuizScore] = useState(null);
  const [answers, setAnswers] = useState({});
  const [courseProgress, setCourseProgress] = useState({
    dsa: 0,
    oop: 0,
    system_design: 0
  });
  const [progressMsg, setProgressMsg] = useState('');

  // Fetch initial progress for current user
  useEffect(() => {
    const fetchUserProgress = async () => {
      const token = localStorage.getItem('skillnex_token');
      if (!token) return;

      try {
        const res = await fetch('http://localhost:8000/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const user = await res.json();
          setCourseProgress({
            dsa: user.dsa_progress || 0,
            oop: user.oop_progress || 0,
            system_design: user.system_design_progress || 0
          });
        }
      } catch (err) {
        console.warn('Could not fetch course progress from backend, using local state.', err);
      }
    };

    fetchUserProgress();
  }, []);

  const courses = [
    {
      id: 'dsa',
      title: 'Data Structures and Algorithms (DSA)',
      desc: 'Master arrays, linked lists, binary trees, dynamic programming, and complexity bounds.',
      completed: courseProgress.dsa,
      total: 5,
      subtopics: [
        {
          name: 'Arrays & Sorting Algorithms',
          content: 'Arrays are contiguous memory blocks. Common sorting includes Bubble Sort O(N^2), Merge Sort O(N log N), and Quick Sort.',
          exercise: 'Write a function in Python that merges two sorted arrays into a single sorted array in O(N+M) time complexity.',
          quiz: {
            question: 'What is the worst-case time complexity of Quick Sort when selecting the first element as pivot?',
            options: ['O(N log N)', 'O(N^2)', 'O(N)', 'O(1)'],
            correct: 1
          }
        },
        {
          name: 'Linked List Implementation',
          content: 'A linked list consists of nodes pointing sequentially. Insertions are O(1) if pointers are given, and searches are O(N).',
          exercise: 'Implement a reverse() function to reverse a singly linked list in place.',
          quiz: {
            question: 'Which linked list node insertion requires O(1) time complexity?',
            options: ['Insert at Head', 'Insert at Middle', 'Search & Insert', 'Insert by Index'],
            correct: 0
          }
        },
        {
          name: 'Binary Trees & BST Search',
          content: 'Binary Search Trees maintain ordered keys where left child < root < right child. Search time complexity is O(log N).',
          exercise: 'Implement an in-order tree traversal function returning nodes in ascending sorted order.',
          quiz: {
            question: 'What is the average time complexity of searching a value in a balanced BST?',
            options: ['O(N)', 'O(log N)', 'O(1)', 'O(N^2)'],
            correct: 1
          }
        },
        {
          name: 'Dynamic Programming Basics',
          content: 'Dynamic Programming breaks complex problems into overlapping subproblems using memoization or bottom-up tabulation.',
          exercise: 'Write a dynamic programming solution for the 0/1 Knapsack problem.',
          quiz: {
            question: 'Which technique is used in top-down dynamic programming to cache subproblem solutions?',
            options: ['Tabulation', 'Memoization', 'Greedy Selection', 'Backtracking'],
            correct: 1
          }
        },
        {
          name: 'Graph Traversal (BFS & DFS)',
          content: 'Graphs model network vertices and edges. Breadth-First Search uses queues while Depth-First Search uses recursion/stacks.',
          exercise: 'Write a Python function to detect cycles in an undirected graph.',
          quiz: {
            question: 'Which data structure is typically used for Breadth-First Search (BFS)?',
            options: ['Stack', 'Queue', 'Priority Queue', 'HashTable'],
            correct: 1
          }
        }
      ]
    },
    {
      id: 'oop',
      title: 'Object-Oriented Programming (OOP)',
      desc: 'Master classes, objects, inheritance, polymorphism, encapsulation, and abstraction in Java/C++.',
      completed: courseProgress.oop,
      total: 2,
      subtopics: [
        {
          name: 'Inheritance vs. Composition',
          content: 'Inheritance allows a subclass to inherit attributes from a superclass (IS-A relationship). Composition creates complex classes by nesting instances (HAS-A relationship).',
          exercise: 'Create a Base Shape class and a Derived Circle class in Java to calculate areas.',
          quiz: {
            question: 'Which OOP concept refers to the ability to take on multiple forms?',
            options: ['Encapsulation', 'Polymorphism', 'Abstraction', 'Inheritance'],
            correct: 1
          }
        },
        {
          name: 'Encapsulation & Abstraction',
          content: 'Encapsulation hides private internal object data and exposes public accessors/mutators. Abstraction exposes only necessary operational interfaces.',
          exercise: 'Design a BankAccount class with private balances and synchronized deposit/withdraw methods.',
          quiz: {
            question: 'Which access modifier restricts field visibility strictly inside the declaring class?',
            options: ['public', 'protected', 'private', 'package-private'],
            correct: 2
          }
        }
      ]
    },
    {
      id: 'system_design',
      title: 'System Design',
      desc: 'Learn about horizontal scaling, vertical scaling, database sharding, caching strategies, and CDN networks.',
      completed: courseProgress.system_design,
      total: 2,
      subtopics: [
        {
          name: 'Caching Strategies (Redis/Memcached)',
          content: 'Caching improves latency by storing high-demand query results in memory. Cache invalidation schemes include LRU (Least Recently Used) and LFU.',
          exercise: 'Draw a system model incorporating a Write-Through caching layer between Node backend and Postgres DB.',
          quiz: {
            question: 'Which cache eviction policy discards the least frequently accessed item first?',
            options: ['LRU', 'LFU', 'FIFO', 'LIFO'],
            correct: 1
          }
        },
        {
          name: 'Load Balancing & Microservices',
          content: 'Load balancers distribute traffic across multiple servers using algorithms like Round Robin, Least Connections, and Consistent Hashing.',
          exercise: 'Design an Nginx load-balancing routing configuration for 3 app servers.',
          quiz: {
            question: 'Which load balancing strategy ensures requests with identical session keys hit the same backend server?',
            options: ['Round Robin', 'Sticky Sessions / IP Hash', 'Random', 'Weighted Round Robin'],
            correct: 1
          }
        }
      ]
    }
  ];

  const selectCourse = (course) => {
    setActiveCourse(course);
    setSelectedSubtopic(course.subtopics[0]);
    setQuizScore(null);
    setAnswers({});
    setProgressMsg('');
  };

  const recordProgress = async (topicName) => {
    if (!activeCourse) return;
    const courseId = activeCourse.id;

    // Update local state immediately
    const currentProg = courseProgress[courseId] || 0;
    const maxProg = activeCourse.total;
    const newProg = Math.min(currentProg + 1, maxProg);

    setCourseProgress({
      ...courseProgress,
      [courseId]: newProg
    });

    setProgressMsg('🎉 Progress Recorded! Active streak & days increased!');
    setTimeout(() => setProgressMsg(''), 4000);

    // Call backend API to persist progress & streak increment
    const token = localStorage.getItem('skillnex_token');
    if (token) {
      try {
        await fetch('http://localhost:8000/api/dashboard/course-progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            course_id: courseId,
            topic_name: topicName
          })
        });
      } catch (e) {
        console.warn('Backend progress update failed, maintained local state.', e);
      }
    }
  };

  const handleQuizSubmit = (quiz) => {
    if (answers[selectedSubtopic.name] === undefined) return;
    const isCorrect = parseInt(answers[selectedSubtopic.name]) === quiz.correct;
    setQuizScore(isCorrect ? 'Correct! 100% Score' : 'Incorrect. Try again!');
    
    if (isCorrect) {
      recordProgress(selectedSubtopic.name);

      const token = localStorage.getItem('skillnex_token');
      if (token) {
        fetch('http://localhost:8000/api/dashboard/mock-tests', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            test_name: `Learning Assessment: ${selectedSubtopic.name}`,
            score: 100,
            total_questions: 1,
            category: 'Technical MCQ'
          })
        }).catch(e => console.warn(e));
      }
    }
  };

  return (
    <div className="page-container">
      {!activeCourse ? (
        <>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '6px' }}>Learning Resource Center</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Structured computer science courses, tutorials, practical sandboxes, and assessment exams.
          </p>

          <div className="learning-layout">
            {courses.map((course) => {
              const progressPercentage = (course.completed / course.total) * 100;
              return (
                <div key={course.id} className="panel subject-card">
                  <h3 className="panel-title" style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{course.title}</h3>
                  <p className="subject-details">{course.desc}</p>
                  
                  <div className="subject-footer">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Progress: {course.completed}/{course.total}</span>
                      <div className="progress-bar-container">
                        <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }} />
                      </div>
                    </div>
                    <button className="btn-primary" onClick={() => selectCourse(course)}>
                      Study <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button className="btn-outline" onClick={() => setActiveCourse(null)}>
              &larr; Back to Courses
            </button>
            {progressMsg && (
              <div style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: '0.9rem', background: 'rgba(0,230,118,0.1)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(0,230,118,0.2)' }}>
                {progressMsg}
              </div>
            )}
          </div>

          <div className="dashboard-grid">
            {/* Left: Study details & exercises */}
            <div className="dashboard-left-col">
              <div className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h2 style={{ fontSize: '1.4rem' }}>{selectedSubtopic.name}</h2>
                  <button 
                    className="btn-primary" 
                    style={{ fontSize: '0.82rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    onClick={() => recordProgress(selectedSubtopic.name)}
                  >
                    <Check size={14} /> Mark as Complete
                  </button>
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', lineHeight: '1.6', marginBottom: '20px' }}>
                  {selectedSubtopic.content}
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
                  <h3 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <Code size={18} style={{ color: 'var(--accent-blue)' }} /> Hands-on Exercise
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px' }}>
                    {selectedSubtopic.exercise}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Subtopic list & Mini Quizzes */}
            <div className="dashboard-right-col">
              {/* Modules list */}
              <div className="panel">
                <h3 className="panel-title">Topics List</h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activeCourse.subtopics.map((sub, sIdx) => {
                    const isSelected = selectedSubtopic.name === sub.name;
                    const isCompleted = sIdx < (courseProgress[activeCourse.id] || 0);

                    return (
                      <li
                        key={sIdx}
                        style={{
                          padding: '10px 14px',
                          background: isSelected ? 'rgba(0,127,255,0.1)' : 'rgba(255,255,255,0.01)',
                          border: isSelected ? '1px solid var(--accent-blue)' : '1px solid rgba(255,255,255,0.05)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.9rem'
                        }}
                        onClick={() => {
                          setSelectedSubtopic(sub);
                          setQuizScore(null);
                        }}
                      >
                        <span>{sub.name}</span>
                        {isCompleted && <CheckCircle size={14} style={{ color: 'var(--accent-green)' }} />}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Assessment Quiz */}
              <div className="panel">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HelpCircle size={18} style={{ color: 'var(--accent-blue)' }} /> Concept Assessment
                </h3>
                <div style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
                  {selectedSubtopic.quiz.question}
                </div>

                <form onSubmit={(e) => { e.preventDefault(); handleQuizSubmit(selectedSubtopic.quiz); }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                    {selectedSubtopic.quiz.options.map((opt, oIdx) => (
                      <label
                        key={oIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        <input
                          type="radio"
                          name={`quiz-${selectedSubtopic.name}`}
                          value={oIdx}
                          checked={answers[selectedSubtopic.name] === String(oIdx)}
                          onChange={(e) => setAnswers({ ...answers, [selectedSubtopic.name]: e.target.value })}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                    Submit Answer
                  </button>
                </form>

                {quizScore && (
                  <div
                    style={{
                      marginTop: '12px',
                      padding: '8px',
                      borderRadius: '6px',
                      fontSize: '0.85rem',
                      textAlign: 'center',
                      background: quizScore.includes('Correct') ? 'rgba(0,230,118,0.1)' : 'rgba(255,61,0,0.1)',
                      color: quizScore.includes('Correct') ? 'var(--accent-green)' : 'var(--accent-red)',
                      border: quizScore.includes('Correct') ? '1px solid rgba(0,230,118,0.2)' : '1px solid rgba(255,61,0,0.2)'
                    }}
                  >
                    {quizScore}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
