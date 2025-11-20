# 🖥️ MLFQ Visualizer & Simulator

A **Python + React-based Multi-Level Feedback Queue (MLFQ) visualizer** designed for learning CPU scheduling concepts. This simulator helps you **visualize process execution, queue transitions, and scheduling statistics** interactively. Perfect for students, educators, and anyone interested in operating systems.

---

## 🚀 Features

- 📊 **MLFQ Scheduling Simulation**  
  Three priority queues with configurable time quantums:
  - Queue 0 (Highest Priority) → Time Quantum = 2
  - Queue 1 (Medium Priority) → Time Quantum = 4
  - Queue 2 (Lowest Priority) → Time Quantum = 8 (FCFS)

- ⏱️ **Timeline Visualization**  
  Visualizes the execution timeline (like a Gantt chart) for all processes.

- 🔄 **Queue Transitions**  
  Tracks when processes move between queues during execution.

- 📈 **Statistics Calculation**  
  Shows average waiting time, turnaround time, CPU utilization, context switches, and queue wait times.

- 💻 **Interactive Frontend**  
  React-based UI to send processes and view results dynamically.

---

## 🛠️ Tech Stack

- **Backend:** Python, FastAPI, Pydantic  
- **Frontend:** React.js, Axios  
- **Other:** Uvicorn (ASGI server), CORS Middleware  

---

## ⚡ Installation & Setup

Follow these steps to get the project running locally:

### **1️⃣ Clone the repository**
``bash
git clone <your-repo-url>
cd mlfq-visualizer  

2️⃣ Setup Backend
1.Navigate to the backend folder:

cd backend

2.Create a virtual environment (if not already created):

  python -m venv venv


3.Activate the virtual environment:

  Windows (PowerShell):

  .\venv\Scripts\Activate.ps1

4.Mac/Linux:

  source venv/bin/activate

5.Install backend dependencies:

  pip install fastapi uvicorn pydantic
3️⃣ Run Backend Server
Run the backend on port 8000:
uvicorn main:app --reload --host 127.0.0.1 --port 8000



Visit the backend API docs to confirm it’s running:


http://127.0.0.1:8000/docs



You should see:


{"message": "MLFQ Scheduler Backend is Running! 🚀"}


4️⃣ Setup Frontend


1.Navigate to the frontend folder:

  cd ../my-vite-app

2.Install frontend dependencies:

  npm install

3.Start the React development server:

  npm run dev

4.React frontend will usually run at

  http://localhost:5173

5️⃣ Using the App

Open your browser and go to the frontend URL (e.g., http://localhost:5173).

Enter process data:

Name

Burst Time

Arrival Time

Priority (optional)

Click Run Simulation.

View:

Process Timeline (Gantt chart)

Queue Transitions

Scheduling Statistics


⚙️ Important Notes


Backend must be running on port 8000 before using the frontend.


Frontend React server and backend server should be running simultaneously.


If you encounter ERR_CONNECTION_REFUSED:


Check that the backend is running.


Ensure Axios requests point to http://127.0.0.1:8000/schedule.


.gitignore is included to ignore temporary/system files (venv/, logs, etc.).



💡 Future Improvements


Dynamic time quantum configuration for queues.


More advanced scheduling algorithms (Round Robin, Priority Scheduling, etc.).


Save simulation results as JSON or CSV.


Interactive charts with animations.



📚 References


FastAPI Documentation


React.js Official Docs


Operating Systems textbooks: CPU Scheduling & MLFQ concepts



🎯 Author
Haseeb Abid Qadri


GitHub: [Your GitHub Link]

Email: [Your Email]

Enjoy exploring MLFQ scheduling! 🚀📊

---

This README is:  
- **Professional** ✅  
- **Step-by-step** for new users ✅  
- Includes **emojis for clarity** ✅  
- Lists **all dependencies and setup instructions** ✅  
- Ready to copy-paste to GitHub.  

---

If you want, I can also **make a shorter “project description” for the GitHub repo main page** that matches this README and includes emojis.  

Do you want me to do that?
