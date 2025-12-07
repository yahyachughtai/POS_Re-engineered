# Modern Point-of-Sale (POS) System

## Overview
This project is a re-engineered, web-based Point-of-Sale system designed to replace a legacy Java Swing application. It features a modern, modular architecture with a dedicated **React** frontend and a robust **FastAPI (Python)** backend, backed by **MongoDB**.

## 🚀 Technology Stack
*   **Frontend:** React 18, Vite, TailwindCSS, Lucide Icons
*   **Backend:** Python 3.10+, FastAPI, Pydantic, Motor (Async MongoDB)
*   **Database:** MongoDB
*   **Authentication:** JWT-based stateless auth (Role-Based: Admin vs Cashier)

## 🛠️ Prerequisites
Ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (v16+)
*   [Python](https://www.python.org/) (v3.10+)
*   [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or Compass)

## 📦 Installation & Setup

### 1. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment:
```bash
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Configure Environment:
Create a `.env` file in the `backend` folder:
```env
MONGO_URI=mongodb://localhost:27017
DB_NAME=pos_system
SECRET_KEY=your_secret_key_here
```

Start the Server:
```bash
uvicorn app.main:app --reload --port 3001
```
*API will run at http://localhost:3001*

### 2. Frontend Setup
Navigate to the frontend directory:
```bash
cd frontend
```

Install packages:
```bash
npm install
```

Start the Development Server:
```bash
npm run dev
```
*App will run at http://localhost:5173* (or similar)

## ✅ Running Tests
The project uses `pytest` for backend testing.

To run the full test suite (Unit + Integration):
```bash
cd backend
# Windows (PowerShell)
$env:PYTHONPATH="."; pytest
# Mac/Linux
PYTHONPATH=. pytest
```

## 📂 Project Structure
```
New/
├── backend/
│   ├── app/
│   │   ├── models/       # Pydantic Schemas (validates data)
│   │   ├── routes/       # API Logic (Sales, Auth, Inventory)
│   │   └── database.py   # DB Connection
│   └── tests/            # Pytest suite
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI (Sidebar, Layout)
│   │   ├── pages/        # Screens (POS, Inventory, Admin)
│   │   └── App.tsx       # Routing
```

## 🔑 Default Credentials (After Seeding)
If you ran the migration or seed scripts:
*   **Admin:** `username: admin`, `password: admin123` (or as set in DB)
*   **Cashier:** `username: cashier1`, `password: pass`

