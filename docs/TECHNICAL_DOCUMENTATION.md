# Technical Documentation
## Point-of-Sale (POS) System

**Version:** 2.0.0 (Modernized)
**Last Updated:** Current Date

---

## 1. System Overview

The Point-of-Sale (POS) System is a web-based application designed to manage retail operations, including sales, inventory management, user administration, and rentals. This modernized version replaces the legacy Java Swing application with a scalable, web-first architecture.

### 1.1 Technology Stack

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React (v18) | Single Page Application (SPA) built with Vite. |
| **Backend** | Python (FastAPI) | High-performance, async REST API. |
| **Database** | MongoDB | Document-oriented database (NoSQL). |
| **ODM** | Motor / Pydantic | Async MongoDB driver and data validation. |
| **Styling** | Tailwind CSS | Utility-first CSS framework. |

### 1.2 Architecture

The system follows a separated Frontend/Backend architecture:

```mermaid
graph TD
    Client[React Client] <-->|REST API| API[FastAPI Backend]
    API <-->|Async Driver| DB[(MongoDB)]
```

---

## 2. Getting Started

### 2.1 Prerequisites
- **Node.js**: v22.12+ (Required for Vite 6)
- **Python**: v3.10+
- **MongoDB**: v5.0+ (Running locally or on Atlas)

### 2.2 Installation

#### Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate  # Windows: venv\Scripts\activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure Environment:
    Create a `.env` file in `backend/`:
    ```ini
    MONGO_URI=mongodb://localhost:27017
    DB_NAME=pos_system
    SECRET_KEY=your_secret_key_here
    ```
5.  Seed Database (Optional):
    ```bash
    python seed_employees.py
    ```
6.  Run Server:
    ```bash
    uvicorn app.main:app --reload --port 3001
    ```

#### Frontend Setup
1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run Development Server:
    ```bash
    npm run dev
    ```

---

## 3. Backend Architecture

### 3.1 Folder Structure
```
backend/
├── app/
│   ├── models/       # Pydantic data models
│   ├── routes/       # API controllers (Auth, Sales, Admin)
│   ├── database.py   # DB connection logic
│   └── main.py       # App entry point
├── tests/            # Test suite
└── requirements.txt  # Python dependencies
```

### 3.2 Key Models

*   **Employee (`EmployeeModel`)**:
    *   Fields: `username`, `name`, `password`, `position` (Enum: Admin/Cashier).
*   **Transaction (`TransactionModel`)**:
    *   Fields: `type` (Sale/Rental/Return), `items`, `total_amount`, `date`.
*   **Item (`ItemModel`)**:
    *   Fields: `item_id`, `name`, `price`, `quantity`, `category`.

### 3.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/login` | Authenticate user (returns generic token) |
| `GET` | `/employees` | List all employees (Admin only) |
| `POST` | `/employees` | Create new employee |
| `DELETE` | `/employees/{id}` | Remove employee |
| `POST` | `/transactions` | Process sale, rental, or return |

---

## 4. Frontend Architecture

### 4.1 Folder Structure
```
frontend/src/
├── components/       # Reusable UI (Layout, Navbar)
├── pages/            # Page Views
│   ├── Admin.tsx     # Employee Management
│   ├── POS.tsx       # Point of Sale Interface
│   ├── Inventory.tsx # Stock Management
│   └── Login.tsx     # Authentication
├── App.tsx           # Main Router
└── main.tsx          # Entry point
```

### 4.2 State Management
- **Local State**: Used for form inputs and temporary UI states (modals).
- **Effect Hooks**: `useEffect` used for data fetching on component mount.
- **Routing**: `react-router-dom` handles client-side navigation.

---

## 5. Planned Improvements

The following items are identified technical debt and planned for future sprints:

1.  **Security Hardening**:
    *   Implement `bcrypt` password hashing (currently plain text).
    *   Replace mock tokens with real JWTs.
2.  **Testing Strategy**:
    *   Add Unit Tests for Frontend Components (Vitest).
    *   Expand Backend Integration Tests to cover 100% of routes.
3.  **Configuration**:
    *   Externalize Frontend API URL (currently hardcoded to `localhost:3001`).

---

## 6. Database Schema

The MongoDB database `pos_system` contains the following collections:

*   **`employees`**: Stores user credentials and access logs.
*   **`items`**: Inventory catalog.
*   **`transactions`**: Complete history of sales and rentals.
*   **`users`**: Customer data for rentals (linked by phone number).

Indexes should be created on:
*   `employees.username` (Unique)
*   `items.item_id` (Unique)
*   `transactions.date` (Descending)
