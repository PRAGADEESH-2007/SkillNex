import React, { useState, useEffect, useRef } from 'react';
import { Folder, FileCode, Play, Terminal, Send, Cpu, Sparkles, X, ChevronRight, Check } from 'lucide-react';

export default function Workspace() {
  const [project, setProject] = useState(null);
  const [activeFile, setActiveFile] = useState(null);
  const [code, setCode] = useState('');
  const [terminalOutput, setTerminalOutput] = useState([
    { text: 'skillnex@cloud-exec:~$', type: 'prompt' }
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: 'Hello! I noticed an issue. Your loop on line 18 is creating an infinite loop condition because "current_sum" is never reset. Try moving the "if current_sum < 0:" check outside the loop.'
    },
    {
      sender: 'user',
      text: 'Thanks, I see it now.'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [suggestedFix, setSuggestedFix] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const terminalEndRef = useRef(null);
  const chatEndRef = useRef(null);

  // Fetch project files from backend
  const fetchProjectData = async () => {
    const token = localStorage.getItem('skillnex_token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:8000/api/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const projects = await response.json();
        if (projects.length > 0) {
          const mainProj = projects[0];
          setProject(mainProj);
          
          // Set default active file (main.py)
          const mainPy = mainProj.files.find(f => f.name === 'main.py');
          if (mainPy) {
            setActiveFile(mainPy);
            setCode(mainPy.content);
          } else if (mainProj.files.length > 0) {
            setActiveFile(mainProj.files[0]);
            setCode(mainProj.files[0].content);
          }
        }
      }
    } catch (err) {
      console.warn('Backend offline, loading client-side workspace mock project.', err);
      // Fallback local seed project structure
      const mockProject = {
        id: 101,
        name: 'InterviewPrep_DSA',
        files: [
          {
            id: 1,
            name: 'main.py',
            path: 'main.py',
            language: 'python',
            content: `def find_max_subarray_sum(nums):\n    current_sum = 0\n    max_sum = nums[0] if nums else 0\n    \n    for num in nums:\n        current_sum = current_sum + num\n        if current_sum < 0:\n            current_sum = 0\n            \n        # Error simulation loop trigger:\n        while current_sum < 0:\n            current_sum = -1\n            \n    return max_sum\n\ntest_array = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\nprint("Running find_max_subarray...")\nresult = find_max_subarray_sum(test_array)\nprint(f"Subarray Maximum Sum: {result}")`
          },
          { id: 2, name: 'utils.py', path: 'utils.py', language: 'python', content: '# Helper utilities\ndef measure_time(func):\n    pass' },
          { id: 3, name: 'linked_list.cpp', path: 'linked_list.cpp', language: 'cpp', content: '// Linked List in C++\n#include <iostream>' },
          { id: 4, name: 'LinkedList.java', path: 'LinkedList.java', language: 'java', content: '// Linked List in Java\npublic class LinkedList {}' },
          { id: 5, name: 'Tree.cpp', path: 'Tree.cpp', language: 'cpp', content: '// Binary Tree in C++' },
          { id: 6, name: 'Server.go', path: 'Server.go', language: 'go', content: 'package main\nimport "fmt"' },
          { id: 7, name: 'Web App.js', path: 'Web App.js', language: 'javascript', content: 'console.log("Web app");' },
          { id: 8, name: 'DataModel.sql', path: 'DataModel.sql', language: 'sql', content: 'CREATE TABLE users (id INT);' }
        ]
      };
      setProject(mockProject);
      setActiveFile(mockProject.files[0]);
      setCode(mockProject.files[0].content);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, []);

  useEffect(() => {
    // Auto-scroll elements
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalOutput, chatHistory]);

  const selectFile = (file) => {
    // Save current file progress locally to state
    if (project && activeFile) {
      const updatedFiles = project.files.map(f => {
        if (f.id === activeFile.id) {
          return { ...f, content: code };
        }
        return f;
      });
      setProject({ ...project, files: updatedFiles });
    }
    
    // Set new active file
    setActiveFile(file);
    setCode(file.content);
    setSuggestedFix(null);
  };

  const handleCodeChange = async (newCode) => {
    setCode(newCode);
    
    // Call background file update API
    const token = localStorage.getItem('skillnex_token');
    if (token && activeFile) {
      try {
        await fetch(`http://localhost:8000/api/files/${activeFile.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ content: newCode })
        });
      } catch (e) {
        // Silently capture
      }
    }
  };

  const runCode = async () => {
    if (isRunning) return;
    setIsRunning(true);

    const prevTerminal = [...terminalOutput];
    setTerminalOutput([
      ...prevTerminal,
      { text: `skillnex@cloud-exec:~$ running ${activeFile ? activeFile.name : 'script.py'}...`, type: 'command' }
    ]);

    const token = localStorage.getItem('skillnex_token');
    const baseUrl = 'http://localhost:8000';

    try {
      if (token && activeFile) {
        // Save current code state before running
        await fetch(`${baseUrl}/api/files/${activeFile.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ content: code })
        });

        // Run sandbox execution
        const runResponse = await fetch(`${baseUrl}/api/sandbox/run`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ code: code, language: activeFile.language })
        });

        const runResult = await runResponse.json();
        
        const outputs = [];
        if (runResult.stdout) {
          outputs.push({ text: runResult.stdout, type: 'stdout' });
        }
        if (runResult.stderr) {
          outputs.push({ text: runResult.stderr, type: 'stderr' });
        }
        outputs.push({ text: `Execution time: ${runResult.execution_time}s`, type: 'meta' });
        outputs.push({ text: 'skillnex@cloud-exec:~$', type: 'prompt' });

        setTerminalOutput(prev => [...prev, ...outputs]);
      } else {
        // Offline demo compilation simulation
        setTimeout(() => {
          const isMainPy = activeFile && activeFile.name === 'main.py';
          const hasInfiniteLoop = code.includes('while current_sum < 0:');

          const outputs = [];
          if (isMainPy && hasInfiniteLoop) {
            outputs.push({ text: 'Running main.py...\n', type: 'stdout' });
            outputs.push({
              text: 'Execution error: Logical infinite loop detected in function find_max_subarray().\n\nExecution time: 5.2s (terminated)',
              type: 'stderr'
            });
          } else {
            outputs.push({ text: 'Running code...\nCompiled and executed successfully.\nHello, World!', type: 'stdout' });
            outputs.push({ text: 'Execution time: 0.12s', type: 'meta' });
          }
          outputs.push({ text: 'skillnex@cloud-exec:~$', type: 'prompt' });

          setTerminalOutput(prev => [...prev, ...outputs]);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setTerminalOutput(prev => [
        ...prev,
        { text: 'Compiler service connection error. Running locally.', type: 'stderr' },
        { text: 'skillnex@cloud-exec:~$', type: 'prompt' }
      ]);
    } finally {
      setTimeout(() => setIsRunning(false), 1500);
    }
  };

  const sendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || aiLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setAiLoading(true);

    const token = localStorage.getItem('skillnex_token');
    const baseUrl = 'http://localhost:8000';

    try {
      if (token) {
        const response = await fetch(`${baseUrl}/api/ai/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            message: userMsg,
            active_file_name: activeFile ? activeFile.name : null,
            active_file_content: code,
            chat_history: chatHistory
          })
        });

        const data = await response.json();
        setChatHistory(prev => [...prev, { sender: 'ai', text: data.message }]);
        if (data.suggested_fix) {
          setSuggestedFix(data.suggested_fix);
        }
      } else {
        // Local simulation fallback logic
        setTimeout(() => {
          if (userMsg.toLowerCase().includes('fix') || userMsg.toLowerCase().includes('correct')) {
            const fix = `def find_max_subarray_sum(nums):\n    current_sum = 0\n    max_sum = nums[0] if nums else 0\n    \n    for num in nums:\n        current_sum = current_sum + num\n        if current_sum > max_sum:\n            max_sum = current_sum\n        if current_sum < 0:\n            current_sum = 0\n            \n    return max_sum`;
            setChatHistory(prev => [
              ...prev,
              {
                sender: 'ai',
                text: 'Moving the reset outside of the loop solves the infinite loop. Click the **Apply Fix** button below to overwrite the editor code with this corrected implementation.'
              }
            ]);
            setSuggestedFix(fix);
          } else {
            setChatHistory(prev => [
              ...prev,
              {
                sender: 'ai',
                text: 'I am analyzing your workspace. Let me know if you would like me to fix the loop on line 18 or provide an optimized solution.'
              }
            ]);
          }
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'Sorry, I am having trouble connecting to my cognitive networks. Let me know if you have code execution active.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const applySuggestedCodeFix = () => {
    if (!suggestedFix) return;
    handleCodeChange(suggestedFix);
    setChatHistory(prev => [
      ...prev,
      { sender: 'ai', text: 'I have applied the corrected code to the editor. You can now press the **Run** button to test the execution!' }
    ]);
    setSuggestedFix(null);
  };

  // Basic syntax highlighter helper
  const highlightCode = (text) => {
    if (!text) return '';
    
    // Quick escape HTML
    let escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Highlighting rules (basic tokenizers)
    const keywords = /\b(def|class|import|from|for|in|while|if|else|elif|return|try|except|print|public|static|void|int|double|char|struct|package|const|let|var|function|CREATE|TABLE|SELECT|FROM|WHERE)\b/g;
    const builtins = /\b(self|list|range|dict|set|str|float|args|kwargs|String|System|out|println|fmt|Println|console|log)\b/g;
    const strings = /("[^"]*"|'[^']*')/g;
    const numbers = /\b(\d+)\b/g;
    const comments = /(\s*#.*|\/\/.*|\/\*[\s\S]*?\*\/)/g;

    escaped = escaped
      .replace(comments, '<span class="syntax-comment">$1</span>')
      .replace(strings, '<span class="syntax-string">$1</span>')
      .replace(keywords, '<span class="syntax-keyword">$1</span>')
      .replace(builtins, '<span class="syntax-builtin">$1</span>')
      .replace(numbers, '<span class="syntax-number">$1</span>');

    return escaped;
  };

  // Split lines to get line numbers
  const linesCount = code ? code.split('\n').length : 1;
  const lineNumbers = Array.from({ length: linesCount }, (_, i) => i + 1);

  // Render specific layout matching screenshots
  const showDiagnosticOrb = activeFile && activeFile.name === 'main.py' && code.includes('while current_sum < 0:');

  return (
    <div className="ide-container">
      {/* 1. Projects Explorer (Left Column) */}
      <div className="ide-explorer-panel">
        <div className="explorer-header">
          <span>Projects</span>
          <div className="explorer-actions">
            <span style={{ cursor: 'pointer', fontSize: '0.8rem' }} onClick={() => alert('New File option')}>[+]</span>
          </div>
        </div>
        
        <div className="file-tree-container">
          {project && (
            <div>
              <div className="tree-folder">
                <ChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
                <Folder size={16} style={{ color: 'var(--accent-blue)' }} />
                <span>{project.name}</span>
              </div>
              
              <ul className="tree-files-list">
                {project.files.map((file) => {
                  const isActive = activeFile && activeFile.id === file.id;
                  return (
                    <li
                      key={file.id}
                      className={`tree-file-item ${isActive ? 'active' : ''}`}
                      onClick={() => selectFile(file)}
                    >
                      <FileCode size={14} style={{ color: isActive ? 'var(--accent-blue)' : 'var(--text-secondary)' }} />
                      <span>{file.name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Floating Languages Grid */}
        <div className="languages-float-panel">
          {['Python', 'Java', 'C++', 'JavaScript', 'Go', 'Rust', 'Ruby', 'PHP', 'Kotlin', 'Swift', 'SQL'].map(lang => {
            const isMatch = activeFile && activeFile.language.toLowerCase() === (lang === 'JavaScript' ? 'javascript' : lang.toLowerCase());
            return (
              <span 
                key={lang} 
                className={`lang-icon-badge ${isMatch ? 'active' : ''}`}
              >
                {lang}
              </span>
            );
          })}
        </div>
      </div>

      {/* 2. Main Editor & Terminal (Center Column) */}
      <div className="ide-center-panel">
        {/* Editor Top Bar */}
        <div className="editor-tabs-bar">
          <div className="editor-tab active">
            <FileCode size={14} style={{ color: 'var(--accent-blue)' }} />
            <span>{activeFile ? activeFile.name : 'Untitled'}</span>
          </div>
          
          <div className="editor-actions-top">
            <button className="run-btn" onClick={runCode} disabled={isRunning}>
              <Play size={14} fill="currentColor" /> {isRunning ? 'RUNNING...' : 'RUN'}
            </button>
          </div>
        </div>

        {/* Editor Typing Area */}
        <div className="code-editor-area">
          <div className="editor-linenumbers">
            {lineNumbers.map(n => (
              <div key={n} style={{ height: '24.8px' }}>{n}</div>
            ))}
          </div>

          <div className="editor-code-input-wrapper">
            {/* Glowing line highlights on line 18 (bug line) as seen in screenshots */}
            {showDiagnosticOrb && (
              <div className="active-line-highlight" style={{ top: `${(18 - 1) * 24.8 + 16}px` }} />
            )}

            <textarea
              className="editor-textarea"
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck="false"
              style={{ lineHeight: '24.8px' }}
            />

            <pre 
              className="editor-highlighted-code" 
              style={{ lineHeight: '24.8px' }}
              dangerouslySetInnerHTML={{ __html: highlightCode(code) }}
            />

            {/* Glowing Analyzer Sphere Overlay */}
            {showDiagnosticOrb && (
              <div className="editor-glow-diagnostic-node">
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', position: 'absolute', top: '10px' }}>
                  SCANNING
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Terminal Container */}
        <div className="ide-terminal-panel">
          <div className="terminal-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={14} /> Integrated Terminal
            </span>
            <X size={14} className="terminal-close" onClick={() => setTerminalOutput([{ text: 'skillnex@cloud-exec:~$', type: 'prompt' }])} />
          </div>

          <div className="terminal-body">
            {terminalOutput.map((line, idx) => {
              if (line.type === 'prompt') {
                return (
                  <div key={idx} className="terminal-line">
                    <span className="terminal-prompt">{line.text}</span> <span className="blinking-cursor">█</span>
                  </div>
                );
              }
              
              const isError = line.text.includes('Execution error:') || line.text.includes('error:');
              return (
                <div 
                  key={idx} 
                  className={`terminal-line ${isError ? 'terminal-error' : ''}`}
                  style={{ color: line.type === 'meta' ? 'var(--text-muted)' : isError ? '#ff5252' : '' }}
                >
                  {line.text}
                </div>
              );
            })}
            <div ref={terminalEndRef} />
          </div>
        </div>
      </div>

      {/* 3. AI Coding Assistant Panel (Right Column) */}
      <div className="ide-chat-panel">
        <div className="chat-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--accent-blue)' }} /> SkillNex AI Assistant
          </span>
          <Cpu size={16} style={{ color: 'var(--text-muted)' }} />
        </div>

        <div className="chat-history">
          {chatHistory.map((chat, idx) => (
            <div key={idx} className={`chat-message ${chat.sender}`}>
              <div className="chat-message-sender">
                {chat.sender === 'ai' ? 'SKILLNEX AI' : 'YOU'}
              </div>
              <div className="chat-message-text">
                {chat.text.includes('```') ? (
                  // Simple renderer for code markdown blocks
                  <div>
                    {chat.text.split('```').map((block, bIdx) => {
                      if (bIdx % 2 === 1) {
                        // This is code
                        const lines = block.split('\n');
                        const lang = lines[0];
                        const codeBlock = lines.slice(1).join('\n');
                        return (
                          <pre key={bIdx}>
                            <code className="syntax-builtin">{codeBlock}</code>
                          </pre>
                        );
                      }
                      return <p key={bIdx}>{block}</p>;
                    })}
                  </div>
                ) : (
                  <p>{chat.text}</p>
                )}
              </div>
            </div>
          ))}
          
          {aiLoading && (
            <div className="chat-message ai">
              <div className="chat-message-sender">SKILLNEX AI</div>
              <div className="chat-message-text">Analyzing code elements...</div>
            </div>
          )}

          {/* Render Quick Action "Apply Fix" if AI recommends a code repair */}
          {suggestedFix && (
            <div style={{ padding: '0 16px', alignSelf: 'flex-start', width: '100%' }}>
              <button 
                className="btn-primary" 
                style={{ 
                  width: '100%', 
                  padding: '10px', 
                  fontSize: '0.85rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px',
                  boxShadow: '0 0 12px rgba(0, 230, 118, 0.25)',
                  background: 'var(--accent-green)',
                  borderColor: 'var(--accent-green)'
                }}
                onClick={applySuggestedCodeFix}
              >
                <Check size={16} /> Apply AI Recommended Code Fix
              </button>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form className="chat-input-area" onSubmit={sendChatMessage}>
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={aiLoading}
          />
          <button type="submit" className="chat-send-btn" disabled={aiLoading}>
            <Send size={16} style={{ color: '#fff' }} />
          </button>
        </form>
      </div>
    </div>
  );
}
