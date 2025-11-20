import React, { useState, useRef } from 'react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import './App.css';
import GanttChart from './components/GanttChart';
import Statistics from './components/Statistics';

function App() {
  const [processes, setProcesses] = useState([
    { name: 'P1', burst_time: 10, arrival_time: 0, priority: 0 },
    { name: 'P2', burst_time: 5, arrival_time: 1, priority: 0 },
    { name: 'P3', burst_time: 8, arrival_time: 2, priority: 0 }
  ]);

  const [newProcess, setNewProcess] = useState({
    name: '',
    burst_time: '',
    arrival_time: '',
    priority: 0
  });

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const resultsRef = useRef(null);

  // Add new process to list
  const addProcess = () => {
    if (!newProcess.name || !newProcess.burst_time || newProcess.arrival_time === '') {
      setError('⚠️ Please fill in all fields');
      return;
    }

    // Check for duplicate process names
    const isDuplicate = processes.some(
      process => process.name.toLowerCase() === newProcess.name.toLowerCase()
    );

    if (isDuplicate) {
      setError(`⚠️ Process name "${newProcess.name}" already exists. Please use a unique name.`);
      return;
    }

    setProcesses([...processes, {
      name: newProcess.name,
      burst_time: parseInt(newProcess.burst_time),
      arrival_time: parseInt(newProcess.arrival_time),
      priority: parseInt(newProcess.priority)
    }]);

    setNewProcess({ name: '', burst_time: '', arrival_time: '', priority: 0 });
    setError('');
  };

  // Remove process from list
  const removeProcess = (index) => {
    setProcesses(processes.filter((_, i) => i !== index));
  };

  // Run MLFQ simulation
  const runSimulation = async () => {
    if (processes.length === 0) {
      setError('⚠️ Please add at least one process');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://127.0.0.1:8000/schedule', processes);
      setResults(response.data);
    } catch (err) {
      setError('❌ Simulation failed. Check console for details.');
      console.error(err);
    }
    
    setLoading(false);
  };

  // Reset everything
  const reset = () => {
    setResults(null);
    setProcesses([
      { name: 'P1', burst_time: 10, arrival_time: 0, priority: 0 },
      { name: 'P2', burst_time: 5, arrival_time: 1, priority: 0 },
      { name: 'P3', burst_time: 8, arrival_time: 2, priority: 0 }
    ]);
  };

  // Download results as PDF
  const downloadPDF = async () => {
    if (!resultsRef.current) return;

    setDownloading(true);

    try {
      // Capture the results section as canvas with high quality settings
      const canvas = await html2canvas(resultsRef.current, {
        scale: 3, // Increased from 2 to 3 for better quality
        backgroundColor: '#1e3c72', // Match gradient background instead of transparent
        logging: false,
        useCORS: true,
        allowTaint: true,
        imageTimeout: 0,
        width: resultsRef.current.scrollWidth,
        height: resultsRef.current.scrollHeight,
        windowWidth: resultsRef.current.scrollWidth,
        windowHeight: resultsRef.current.scrollHeight
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0); // Use JPEG with max quality

      // Calculate PDF dimensions for better fit
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const imgAspectRatio = imgWidth / imgHeight;

      // Use A4 landscape if content is wide
      const pdf = new jsPDF({
        orientation: imgAspectRatio > 1 ? 'landscape' : 'portrait',
        unit: 'px',
        format: 'a4',
        compress: false // Don't compress for better quality
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Scale to fit while maintaining aspect ratio
      let finalWidth = pdfWidth;
      let finalHeight = pdfWidth / imgAspectRatio;

      // If height exceeds page, scale down
      if (finalHeight > pdfHeight) {
        finalHeight = pdfHeight;
        finalWidth = pdfHeight * imgAspectRatio;
      }

      const x = (pdfWidth - finalWidth) / 2;
      const y = (pdfHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight, '', 'FAST');

      // Save the PDF
      const timestamp = new Date().toISOString().slice(0, 10);
      pdf.save(`MLFQ_Results_${timestamp}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      setError('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="App">
      {/* Floating Info Button */}
      <button
        className="info-button"
        onClick={() => setShowInfoPanel(true)}
        title="Learn about MLFQ"
      >
        <span className="info-icon">ℹ️</span>
      </button>

      {/* Info Panel Modal */}
      {showInfoPanel && (
        <div className="info-panel-overlay" onClick={() => setShowInfoPanel(false)}>
          <div className="info-panel" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={() => setShowInfoPanel(false)}>✕</button>

            <h2 className="info-title">📚 What is MLFQ?</h2>
            <p className="info-intro">
              <strong>Multi-Level Feedback Queue (MLFQ)</strong> is a CPU scheduling algorithm that uses multiple queues
              with different priority levels to optimize both response time and turnaround time.
            </p>

            <div className="info-section">
              <h3>🎯 How It Works</h3>
              <div className="queue-explanation">
                <div className="queue-level">
                  <div className="queue-badge queue-0">Queue 0 - Highest Priority</div>
                  <p>Time Quantum: <strong>2 units</strong></p>
                  <p>New processes start here for fast response time</p>
                </div>
                <div className="queue-level">
                  <div className="queue-badge queue-1">Queue 1 - Medium Priority</div>
                  <p>Time Quantum: <strong>4 units</strong></p>
                  <p>Processes that didn't complete in Queue 0 move here</p>
                </div>
                <div className="queue-level">
                  <div className="queue-badge queue-2">Queue 2 - Lowest Priority</div>
                  <p>Time Quantum: <strong>8 units</strong></p>
                  <p>Long-running processes (FCFS behavior)</p>
                </div>
              </div>
            </div>

            <div className="info-section">
              <h3>⚡ Key Rules</h3>
              <ul className="rules-list">
                <li><strong>Priority:</strong> Queue 0 &gt; Queue 1 &gt; Queue 2</li>
                <li><strong>New Arrivals:</strong> All new processes enter Queue 0</li>
                <li><strong>Demotion:</strong> If a process uses its full time quantum, it moves to the next lower queue</li>
                <li><strong>Preemption:</strong> Higher priority queues can interrupt lower priority ones</li>
                <li><strong>Completion:</strong> If a process finishes, it exits the system</li>
              </ul>
            </div>

            <div className="info-section">
              <h3>📊 Visual Diagram</h3>
              <div className="mlfq-diagram">
                <div className="diagram-flow">
                  <div className="flow-item">
                    <div className="flow-box new-process">New Process</div>
                    <div className="flow-arrow">⬇️</div>
                  </div>
                  <div className="flow-item">
                    <div className="flow-box q0">Queue 0 (TQ=2)</div>
                    <div className="flow-split">
                      <div className="flow-branch">
                        <span className="branch-label">✅ Complete</span>
                        <div className="flow-arrow">➡️</div>
                        <div className="flow-box done">Done</div>
                      </div>
                      <div className="flow-branch">
                        <span className="branch-label">⏱️ Timeout</span>
                        <div className="flow-arrow">⬇️</div>
                      </div>
                    </div>
                  </div>
                  <div className="flow-item">
                    <div className="flow-box q1">Queue 1 (TQ=4)</div>
                    <div className="flow-split">
                      <div className="flow-branch">
                        <span className="branch-label">✅ Complete</span>
                        <div className="flow-arrow">➡️</div>
                        <div className="flow-box done">Done</div>
                      </div>
                      <div className="flow-branch">
                        <span className="branch-label">⏱️ Timeout</span>
                        <div className="flow-arrow">⬇️</div>
                      </div>
                    </div>
                  </div>
                  <div className="flow-item">
                    <div className="flow-box q2">Queue 2 (TQ=8)</div>
                    <div className="flow-arrow">➡️</div>
                    <div className="flow-box done">Done</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="info-section">
              <h3>💡 Benefits</h3>
              <ul className="benefits-list">
                <li>⚡ Fast response for short processes</li>
                <li>⏰ Fair treatment of long processes</li>
                <li>🔄 Adapts to process behavior dynamically</li>
                <li>🎯 Balances turnaround time and waiting time</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <header className="header">
          <h1>🚀 MLFQ Scheduling Visualizer</h1>
          <p>Multi-Level Feedback Queue Simulator</p>
        </header>

        {/* Process Input Section */}
        <div className="input-section">
          <div className="section-header">
            <div className="header-content">
              <h2>⚙️ Configure Processes</h2>
              <p className="section-subtitle">Add processes to simulate CPU scheduling</p>
            </div>
            <div className="process-counter">
              <span className="counter-value">{processes.length}</span>
              <span className="counter-label">Processes</span>
            </div>
          </div>

          {/* Input Form with Icons */}
          <div className="input-form">
            <div className="input-wrapper">
              <label className="input-label">
                <span className="label-icon">📝</span>
                Process Name
              </label>
              <input
                type="text"
                placeholder="e.g., P1, Process-A"
                value={newProcess.name}
                onChange={(e) => setNewProcess({...newProcess, name: e.target.value})}
                className="modern-input"
              />
            </div>

            <div className="input-wrapper">
              <label className="input-label">
                <span className="label-icon">⏱️</span>
                Burst Time
              </label>
              <input
                type="number"
                placeholder="e.g., 10"
                value={newProcess.burst_time}
                onChange={(e) => setNewProcess({...newProcess, burst_time: e.target.value})}
                min="1"
                className="modern-input"
              />
            </div>

            <div className="input-wrapper">
              <label className="input-label">
                <span className="label-icon">🕐</span>
                Arrival Time
              </label>
              <input
                type="number"
                placeholder="e.g., 0"
                value={newProcess.arrival_time}
                onChange={(e) => setNewProcess({...newProcess, arrival_time: e.target.value})}
                min="0"
                className="modern-input"
              />
            </div>

            <button onClick={addProcess} className="btn-add-modern">
              <span className="btn-icon">➕</span>
              <span className="btn-text">Add Process</span>
            </button>
          </div>

          {error && (
            <div className="error-message-modern">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Process List */}
          <div className="process-list-modern">
            <h3 className="list-title">
              <span className="title-icon">📋</span>
              Current Process Queue
            </h3>
            
            {processes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p className="empty-title">No processes in queue</p>
                <p className="empty-subtitle">Add some processes to get started!</p>
              </div>
            ) : (
              <div className="process-grid">
                {processes.map((process, index) => (
                  <div key={index} className="process-card">
                    <div className="process-card-header">
                      <span className="process-badge">{process.name}</span>
                      <button 
                        onClick={() => removeProcess(index)}
                        className="btn-remove-modern"
                        title="Remove process"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="process-card-body">
                      <div className="process-info">
                        <span className="info-icon">⏱️</span>
                        <span className="info-label">Burst:</span>
                        <span className="info-value">{process.burst_time}</span>
                      </div>
                      <div className="process-info">
                        <span className="info-icon">🕐</span>
                        <span className="info-label">Arrival:</span>
                        <span className="info-value">{process.arrival_time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="action-buttons-modern">
            <button 
              onClick={runSimulation} 
              disabled={loading || processes.length === 0}
              className="btn-simulate-modern"
            >
              <span className="btn-icon">{loading ? '⏳' : '▶️'}</span>
              <span className="btn-text">
                {loading ? 'Running Simulation...' : 'Start Simulation'}
              </span>
            </button>
            
            <button onClick={reset} className="btn-reset-modern">
              <span className="btn-icon">🔄</span>
              <span className="btn-text">Reset All</span>
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="results-section" ref={resultsRef}>
            <div className="results-header">
              <div className="results-header-content">
                <h2>📊 Simulation Results</h2>
                <p className="results-subtitle">Analysis of MLFQ scheduling algorithm</p>
              </div>
              <button
                onClick={downloadPDF}
                disabled={downloading}
                className="btn-download"
                title="Download as PDF"
              >
                <span className="btn-icon">{downloading ? '⏳' : '📥'}</span>
                <span className="btn-text">
                  {downloading ? 'Generating PDF...' : 'Download PDF'}
                </span>
              </button>
            </div>

            {/* Input Processes Summary */}
            <div className="input-processes-summary">
              <h3>📥 Input Processes</h3>
              <div className="input-processes-grid">
                {processes.map((process, index) => (
                  <div key={index} className="input-process-item">
                    <div className="input-process-name">{process.name}</div>
                    <div className="input-process-details">
                      <span className="detail-item">
                        <span className="detail-icon">⏱️</span>
                        <span className="detail-label">Burst:</span>
                        <span className="detail-value">{process.burst_time}</span>
                      </span>
                      <span className="detail-item">
                        <span className="detail-icon">🕐</span>
                        <span className="detail-label">Arrival:</span>
                        <span className="detail-value">{process.arrival_time}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <GanttChart timeline={results.timeline} />

            <Statistics
              statistics={results.statistics}
              queueTransitions={results.queue_transitions}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;