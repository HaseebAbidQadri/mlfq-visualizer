import React, { useState } from 'react';
import './Statistics.css';

function Statistics({ statistics, queueTransitions }) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedProcess, setSelectedProcess] = useState('all');
  const [showTimeline, setShowTimeline] = useState(true);

  // Get unique process names
  const processNames = [...new Set(queueTransitions.map(t => t.process))];

  // Function to determine transition type and styling
  const getTransitionInfo = (transition) => {
    if (transition.from_queue === null) {
      // New process arrival
      return {
        type: 'arrival',
        icon: '🆕',
        label: 'New Arrival',
        color: '#10b981',
        description: 'Process entered the system'
      };
    } else if (transition.to_queue > transition.from_queue) {
      // Demotion (moved to lower priority)
      return {
        type: 'demotion',
        icon: '⬇️',
        label: 'Deprioritized',
        color: '#f59e0b',
        description: 'Moved to lower priority queue'
      };
    } else if (transition.to_queue < transition.from_queue) {
      // Promotion (moved to higher priority) - rare but possible
      return {
        type: 'promotion',
        icon: '⬆️',
        label: 'Promoted',
        color: '#3b82f6',
        description: 'Moved to higher priority queue'
      };
    } else {
      // Same queue (preempted and back)
      return {
        type: 'preempted',
        icon: '🔄',
        label: 'Came Back',
        color: '#8b5cf6',
        description: 'Returned to same queue'
      };
    }
  };

  // Filter transitions based on selected filter and process
  const filteredTransitions = queueTransitions.filter(transition => {
    // Filter by type
    if (selectedFilter !== 'all') {
      const info = getTransitionInfo(transition);
      if (info.type !== selectedFilter) return false;
    }
    // Filter by process
    if (selectedProcess !== 'all') {
      if (transition.process !== selectedProcess) return false;
    }
    return true;
  });

  return (
    <div className="statistics-container">
      <div className="stats-grid">
        {/* Summary Stats */}
        <div className="stat-card">
          <div className="stat-value">{statistics.average_waiting_time}</div>
          <div className="stat-label">Avg Waiting Time</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{statistics.average_turnaround_time}</div>
          <div className="stat-label">Avg Turnaround Time</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{statistics.cpu_utilization}%</div>
          <div className="stat-label">CPU Utilization</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{statistics.total_time}</div>
          <div className="stat-label">Total Time</div>
        </div>
      </div>

      {/* Process Details Table */}
      <div className="process-details">
        <h3>📊 Process Details</h3>
        <table>
          <thead>
            <tr>
              <th>Process</th>
              <th>Waiting Time</th>
              <th>Turnaround Time</th>
              <th>Completion Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {statistics.processes.map((process, index) => (
              <tr key={index}>
                <td><strong>{process.name}</strong></td>
                <td>{process.waiting_time}</td>
                <td>{process.turnaround_time}</td>
                <td>{process.completion_time}</td>
                <td>
                  <span className="status-badge completed">
                    ✅ Completed
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Queue Transitions - Enhanced */}
      <div className="queue-transitions">
        <div className="section-header-timeline">
          <h3>🔄 Complete Simulation Timeline</h3>
          <button
            className="toggle-timeline-btn"
            onClick={() => setShowTimeline(!showTimeline)}
          >
            {showTimeline ? '▼ Hide Timeline' : '▶ Show Timeline'}
          </button>
        </div>

        {showTimeline && (
          <>
        {/* Simulation Summary */}
        <div className="simulation-summary">
          <div className="summary-item">
            <span className="summary-icon">📊</span>
            <div className="summary-content">
              <span className="summary-label">Total Events</span>
              <span className="summary-value">{queueTransitions.length}</span>
            </div>
          </div>
          <div className="summary-item">
            <span className="summary-icon">⏱️</span>
            <div className="summary-content">
              <span className="summary-label">Total Time</span>
              <span className="summary-value">{statistics.total_time} units</span>
            </div>
          </div>
          <div className="summary-item">
            <span className="summary-icon">✅</span>
            <div className="summary-content">
              <span className="summary-label">Completed</span>
              <span className="summary-value">{statistics.processes.length} processes</span>
            </div>
          </div>
          <div className="summary-item">
            <span className="summary-icon">⚡</span>
            <div className="summary-content">
              <span className="summary-label">CPU Efficiency</span>
              <span className="summary-value">{statistics.cpu_utilization}%</span>
            </div>
          </div>
        </div>

        {/* Process Selector */}
        <div className="process-selector">
          <label className="selector-label">
            <span className="selector-icon">👤</span>
            Filter by Process:
          </label>
          <select
            className="process-select"
            value={selectedProcess}
            onChange={(e) => setSelectedProcess(e.target.value)}
          >
            <option value="all">All Processes</option>
            {processNames.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        {/* Timeline Filters */}
        <div className="timeline-filters">
          <button
            className={`filter-btn ${selectedFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('all')}
          >
            <span className="filter-icon">📋</span>
            All Events ({queueTransitions.length})
          </button>
          <button
            className={`filter-btn ${selectedFilter === 'arrival' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('arrival')}
          >
            <span className="filter-icon">🆕</span>
            New Arrivals ({queueTransitions.filter(t => t.from_queue === null).length})
          </button>
          <button
            className={`filter-btn ${selectedFilter === 'demotion' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('demotion')}
          >
            <span className="filter-icon">⬇️</span>
            Deprioritized ({queueTransitions.filter(t => t.from_queue !== null && t.to_queue > t.from_queue).length})
          </button>
          <button
            className={`filter-btn ${selectedFilter === 'promotion' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('promotion')}
          >
            <span className="filter-icon">⬆️</span>
            Promoted ({queueTransitions.filter(t => t.from_queue !== null && t.to_queue < t.from_queue).length})
          </button>
          <button
            className={`filter-btn ${selectedFilter === 'preempted' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('preempted')}
          >
            <span className="filter-icon">🔄</span>
            Came Back ({queueTransitions.filter(t => t.from_queue !== null && t.to_queue === t.from_queue).length})
          </button>
        </div>

        <div className="transitions-legend">
          <div className="legend-badge arrival">🆕 New Arrival</div>
          <div className="legend-badge demotion">⬇️ Deprioritized</div>
          <div className="legend-badge preempted">🔄 Came Back</div>
          <div className="legend-badge promotion">⬆️ Promoted</div>
        </div>

        <div className="filter-result-info">
          Showing <strong>{filteredTransitions.length}</strong> of <strong>{queueTransitions.length}</strong> events
        </div>

        <div className="transitions-list">
          {filteredTransitions.map((transition, index) => {
            const info = getTransitionInfo(transition);
            
            return (
              <div 
                key={index} 
                className={`transition-item ${info.type}`}
                style={{ borderLeftColor: info.color }}
              >
                <div className="transition-icon" style={{ background: info.color }}>
                  {info.icon}
                </div>
                
                <div className="transition-time">
                  <span className="time-label">Time</span>
                  <span className="time-value">{transition.time}</span>
                </div>
                
                <div className="transition-content">
                  <div className="transition-header">
                    <span className="process-name">{transition.process}</span>
                    <span 
                      className="transition-badge"
                      style={{ background: info.color }}
                    >
                      {info.label}
                    </span>
                  </div>
                  
                  <div className="transition-details">
                    {transition.from_queue === null ? (
                      <>
                        <span className="queue-info">
                          Entered system → <strong>Queue {transition.to_queue}</strong>
                        </span>
                        <span className="queue-priority">
                          (Priority: {transition.to_queue === 0 ? 'Highest' : transition.to_queue === 1 ? 'Medium' : 'Lowest'})
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="queue-info">
                          Queue <strong>{transition.from_queue}</strong> → Queue <strong>{transition.to_queue}</strong>
                        </span>
                        <span className="queue-description">
                          {info.description}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </>
        )}
      </div>
    </div>
  );
}

export default Statistics;