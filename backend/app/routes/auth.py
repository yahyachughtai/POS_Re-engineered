from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional
from app.database import get_database
from app.models.employee_model import EmployeeModel, PositionEnum
from datetime import datetime

router = APIRouter()

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    username: str
    name: str
    position: str
    token: str # Mock token for now

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db = Depends(get_database)):
    # Find employee by username
    employee = await db["employees"].find_one({"username": request.username})
    
    if not employee:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # In a real app, verify hashed password. For migration, we might check plain text first or hash it.
    # Assuming the DB will be seeded with hashed passwords, but implementation plan mentioned upgrading.
    # For now, simplistic check:
    if employee["password"] != request.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Log the login
    log_entry = {
        "timestamp": datetime.utcnow(),
        "action": f"Login by {employee['username']}"
    }
    await db["employees"].update_one(
        {"_id": employee["_id"]},
        {"$push": {"logs": log_entry}}
    )

    return {
        "username": employee["username"],
        "name": employee["name"],
        "position": employee["position"],
        "token": f"fake-jwt-token-{employee['_id']}" 
    }
