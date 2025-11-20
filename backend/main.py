from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class Process(BaseModel):
    name: str
    burst_time: int
    arrival_time: int
    priority: int = 0

class ScheduleResult(BaseModel):
    timeline: List[dict]
    statistics: dict
    queue_transitions: List[dict]

# Test endpoint
@app.get("/")
def read_root():
    return {"message": "MLFQ Scheduler Backend is Running! 🚀"}

# MLFQ Scheduling Algorithm
@app.post("/schedule", response_model=ScheduleResult)
def mlfq_schedule(processes: List[Process]):
    """
    Multi-Level Feedback Queue Scheduling
    Queue 0: Highest priority, time quantum = 2
    Queue 1: Medium priority, time quantum = 4
    Queue 2: Lowest priority, time quantum = 8 (FCFS)
    """
    
    # Time quantums for each queue
    TIME_QUANTUM = [2, 4, 8]
    
    # Initialize queues (0 = highest priority)
    queues = [[], [], []]
    
    # Process tracking
    processes_data = []
    for p in processes:
        processes_data.append({
            'name': p.name,
            'burst_time': p.burst_time,
            'remaining_time': p.burst_time,
            'arrival_time': p.arrival_time,
            'priority': p.priority,
            'current_queue': 0,  # Start in highest priority queue
            'waiting_time': 0,
            'turnaround_time': 0,
            'start_time': -1,
            'completion_time': 0
        })
    
    # Sort by arrival time
    processes_data.sort(key=lambda x: x['arrival_time'])
    
    current_time = 0
    timeline = []
    queue_transitions = []
    completed = []
    context_switches = 0
    last_process = None

    # Track time spent in each queue for each process
    queue_wait_times = {0: [], 1: [], 2: []}
    process_queue_entry_time = {}
    process_queue_tracking = {}  # Track which queue each process is in

    # Add initial processes to queue 0
    ready_queue_idx = 0
    process_idx = 0

    while len(completed) < len(processes_data):
        # Add newly arrived processes to queue 0
        while process_idx < len(processes_data) and processes_data[process_idx]['arrival_time'] <= current_time:
            queues[0].append(processes_data[process_idx])
            process_name = processes_data[process_idx]['name']
            process_queue_entry_time[process_name] = current_time
            process_queue_tracking[process_name] = 0
            queue_transitions.append({
                'time': current_time,
                'process': process_name,
                'from_queue': None,
                'to_queue': 0
            })
            process_idx += 1

        # Find the highest priority non-empty queue
        current_queue = -1
        for i in range(3):
            if queues[i]:
                current_queue = i
                break

        # If no process is ready, advance time
        if current_queue == -1:
            if process_idx < len(processes_data):
                current_time = processes_data[process_idx]['arrival_time']
            continue

        # Get process from current queue
        process = queues[current_queue].pop(0)

        # Track context switches (when CPU switches to a different process)
        if last_process is not None and last_process != process['name']:
            context_switches += 1
        last_process = process['name']

        # Calculate wait time in queue - record wait time for this specific queue
        if process['name'] in process_queue_entry_time:
            wait_in_queue = current_time - process_queue_entry_time[process['name']]
            if wait_in_queue > 0:  # Only record actual wait time
                queue_wait_times[current_queue].append(wait_in_queue)

        # Record start time
        if process['start_time'] == -1:
            process['start_time'] = current_time
        
        # Execute for time quantum or remaining time
        time_quantum = TIME_QUANTUM[current_queue]
        execution_time = min(time_quantum, process['remaining_time'])
        
        # Add to timeline
        timeline.append({
            'process': process['name'],
            'start': current_time,
            'end': current_time + execution_time,
            'queue': current_queue
        })
        
        # Update process
        process['remaining_time'] -= execution_time
        current_time += execution_time
        
        # Add newly arrived processes
        while process_idx < len(processes_data) and processes_data[process_idx]['arrival_time'] <= current_time:
            queues[0].append(processes_data[process_idx])
            process_name = processes_data[process_idx]['name']
            process_queue_entry_time[process_name] = current_time
            process_queue_tracking[process_name] = 0
            queue_transitions.append({
                'time': current_time,
                'process': process_name,
                'from_queue': None,
                'to_queue': 0
            })
            process_idx += 1

        # Check if process is complete
        if process['remaining_time'] == 0:
            process['completion_time'] = current_time
            process['turnaround_time'] = current_time - process['arrival_time']
            process['waiting_time'] = process['turnaround_time'] - process['burst_time']
            completed.append(process)
        else:
            # Move to lower priority queue (if not already at lowest)
            if current_queue < 2:
                new_queue = current_queue + 1
                queues[new_queue].append(process)
                process['current_queue'] = new_queue
                process_queue_entry_time[process['name']] = current_time
                process_queue_tracking[process['name']] = new_queue
                queue_transitions.append({
                    'time': current_time,
                    'process': process['name'],
                    'from_queue': current_queue,
                    'to_queue': new_queue
                })
            else:
                # Stay in lowest queue (FCFS behavior)
                queues[current_queue].append(process)
                process_queue_entry_time[process['name']] = current_time
                process_queue_tracking[process['name']] = current_queue
    
    # Calculate statistics
    total_waiting_time = sum(p['waiting_time'] for p in completed)
    total_turnaround_time = sum(p['turnaround_time'] for p in completed)
    total_burst_time = sum(p['burst_time'] for p in completed)

    avg_waiting_time = total_waiting_time / len(completed)
    avg_turnaround_time = total_turnaround_time / len(completed)
    cpu_utilization = (total_burst_time / current_time) * 100

    # Calculate average queue wait times
    avg_queue_wait = {}
    for queue_num in range(3):
        if queue_wait_times[queue_num]:
            avg_queue_wait[f'queue_{queue_num}'] = round(sum(queue_wait_times[queue_num]) / len(queue_wait_times[queue_num]), 2)
        else:
            avg_queue_wait[f'queue_{queue_num}'] = 0

    statistics = {
        'average_waiting_time': round(avg_waiting_time, 2),
        'average_turnaround_time': round(avg_turnaround_time, 2),
        'cpu_utilization': round(cpu_utilization, 2),
        'total_time': current_time,
        'context_switches': context_switches,
        'average_queue_wait_time': avg_queue_wait,
        'processes': [
            {
                'name': p['name'],
                'waiting_time': p['waiting_time'],
                'turnaround_time': p['turnaround_time'],
                'completion_time': p['completion_time']
            }
            for p in completed
        ]
    }
    
    return {
        'timeline': timeline,
        'statistics': statistics,
        'queue_transitions': queue_transitions
    }


# 🛠️ **Backend Implementation for MLFQ Scheduling Algorithm**

# ## ✅ **What This Code Does:**

# 1. **Three Priority Queues:**
#    - Queue 0 (highest): Time quantum = 2
#    - Queue 1 (medium): Time quantum = 4  
#    - Queue 2 (lowest): Time quantum = 8

# 2. **Process Flow:**
#    - New processes start in Queue 0
#    - If they don't finish, they move to Queue 1
#    - If still not done, they move to Queue 2

# 3. **Returns:**
#    - Timeline of execution (for Gantt chart)
#    - Statistics (waiting time, turnaround time, CPU utilization)
#    - Queue transitions (shows when processes move between queues)

# ---

# ## 🧪 **Test the Backend**

# After saving `main.py`, the backend should auto-reload.

# Go to your browser:
# ```
# http://localhost:8000/docs