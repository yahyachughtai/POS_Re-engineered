# Smell Verification Report

## Code Smells

### 1. LONG METHOD & LARGE CLASS (✅ Fixed)
**Old**: `Management.java` (387 LOC), `Payment_Interface.java` (244 LOC) had multiple responsibilities.
**New**:
- **Modular Architecture**: Code is split into `routes`, `models`, and `schemas`.
- **Controllers**: `app/routes/` contains separate files for `auth.py`, `sales.py`, `inventory.py`, `admin.py`.
- **Single Responsibility**: Each route function handles a specific endpoint.

### 2. PRIMITIVE OBSESSION (✅ Fixed)
**Old**: Used `String` for operation types, `long` for phones.
**New**:
- **Pydantic Models**: Strong typing with validation (e.g., `EmployeeModel`, `SalesModel`).
- **Enums**: Used for fixed sets of values.
    - `PositionEnum` (Admin/Cashier) in `app/models/employee_model.py`.
    - `TransactionType` (Sale/Rental/Return) in `app/models/transaction_model.py`.
    - `PyObjectId` for handling MongoDB ObjectIDs securely.

### 3. LONG PARAMETER LIST & DATA CLUMPS (✅ Fixed)
**Old**: Methods with 5+ parameters or repeated groups of fields.
**New**:
- **Data Transfer Objects (DTOs)**: FastAPI uses Pydantic models (`Body(...)`) to group parameters into objects.
    - Example: `create_transaction` uses `TransactionModel` which encapsulates type, items, and customer info.

### 4. DUPLICATE CODE (✅ Fixed)
**Old**: Repeated File I/O logic, OS detection.
**New**:
- **Centralized Database**: `app/database.py` handles connection logic once.
- **Dependency Injection**: `get_database` dependency used across all routes.
- **No Manual File I/O**: Using MongoDB (Motor) instead of manual text file parsing.

### 5. SWITCH STATEMENTS & FEATURE ENVY (✅ Fixed)
**Old**: Deeply nested if-else chains for transaction types.
**New**:
- **Structured Logic**: `app/routes/sales.py` handles logic cleanly using `TransactionType` Enum.
- **DTOs**: Logic operates on strongly-typed models rather than raw strings.

## Data Smells

### 1. DUPLICATE DATA (✅ Fixed)
**Old**: Hardcoded file paths in 7+ classes.
**New**:
- **Environment Variables**: `MONGO_URI`, `DB_NAME` stored in `.env`.
- **Single Source of Truth**: Database connection strings are defined in one place (`app/database.py`).

### 2. MISSING KEYS/CONSTRAINTS (✅ Fixed)
**Old**: Text files without primary keys.
**New**:
- **MongoDB `_id`**: Automatically generated unique primary key.
- **Unique Constraints**: enforced at application level (e.g., username uniqueness check in `create_employee`).

### 3. HARDCODED PATHS (✅ Fixed)
**Old**: "Database/employeeDatabase.txt" hardcoded everywhere.
**New**:
- **No Flat Files**: Data is stored in MongoDB.
- **Config**: Configuration via `dotenv` (`os.getenv`).
