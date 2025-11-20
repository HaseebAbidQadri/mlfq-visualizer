import React from 'react';
import './GanttChart.css';

function GanttChart({ timeline }) {
  // Get colors for different queues
  const getQueueColor = (queue) => {
    const colors = {
      0: '#667eea', // Purple - Highest priority
      1: '#f093fb', // Pink - Medium priority
      2: '#4facfe'  // Blue - Lowest priority
    };
    return colors[queue] || '#ccc';
  };

  // Calculate total time for scaling
  const totalTime = timeline.length > 0 ? timeline[timeline.length - 1].end : 0;

  return (
    <div className="gantt-container">
      <h3>Gantt Chart Timeline</h3>
      
      <div className="gantt-legend">
        <div className="legend-item">
          <span className="legend-color" style={{backgroundColor: '#667eea'}}></span>
          Queue 0 (High Priority - TQ=2)
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{backgroundColor: '#f093fb'}}></span>
          Queue 1 (Medium Priority - TQ=4)
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{backgroundColor: '#4facfe'}}></span>
          Queue 2 (Low Priority - TQ=8)
        </div>
      </div>

      <div className="gantt-chart">
        <div className="timeline-bar">
          {timeline.map((segment, index) => {
            const width = ((segment.end - segment.start) / totalTime) * 100;
            return (
              <div
                key={index}
                className="timeline-segment"
                style={{
                  width: `${width}%`,
                  backgroundColor: getQueueColor(segment.queue)
                }}
                title={`${segment.process}: ${segment.start}-${segment.end} (Q${segment.queue})`}
              >
                <span className="segment-label">
                  {segment.process}
                </span>
                <span className="segment-time">
                  {segment.start}-{segment.end}
                </span>
              </div>
            );
          })}
        </div>
        
        <div className="time-axis">
          {timeline.map((segment, index) => (
            <div 
              key={index} 
              className="time-marker"
              style={{ width: `${((segment.end - segment.start) / totalTime) * 100}%` }}
            >
              {segment.start}
            </div>
          ))}
          <div className="time-marker">{totalTime}</div>
        </div>
      </div>
    </div>
  );
}

export default GanttChart;