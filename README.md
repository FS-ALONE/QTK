# Quantum Teleportation Simulator

A modern, visually rich, multi-mode Quantum Teleportation Simulation Web Application using Python (backend) and HTML/CSS/JavaScript (frontend).

## Features
- **5 Simulation Modes**: Basic, Multi-Qubit, Communication, Network, and Entanglement Visualization.
- **Backend Simulation**: Powered by IBM's Qiskit framework to run authentic quantum circuits.
- **Frontend UI**: Sci-fi themed, dark mode, glassmorphism interface.

## Prerequisites
- Python 3.8+
- Node.js (optional, if you want to run a separate frontend server, but not required as Flask serves the frontend)

## Installation

1. Navigate to the project directory:
   ```bash
   cd quantum-teleportation-app
   ```

2. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

1. Start the Flask server:
   ```bash
   python backend/app.py
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:5001
   ```

## Folder Structure
- `backend/`: Contains Flask server and Qiskit logic.
- `frontend/`: Contains HTML, CSS, and JS files for the UI.
- `requirements.txt`: Python dependencies.
