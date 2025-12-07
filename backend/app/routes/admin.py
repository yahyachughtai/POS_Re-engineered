from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from app.database import get_database
from app.models.employee_model import EmployeeModel, PositionEnum
from bson import ObjectId

router = APIRouter()

@router.get("/employees", response_model=List[EmployeeModel])
async def get_employees(db = Depends(get_database)):
    employees = await db["employees"].find().to_list(100)
    return employees

@router.post("/employees", response_model=EmployeeModel, status_code=status.HTTP_201_CREATED)
async def create_employee(employee: EmployeeModel, db = Depends(get_database)):
    emp_dict = employee.dict(by_alias=True)
    if "_id" in emp_dict:
        del emp_dict["_id"]
        
    # Check duplicate username
    existing = await db["employees"].find_one({"username": employee.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    new_emp = await db["employees"].insert_one(emp_dict)
    created_emp = await db["employees"].find_one({"_id": new_emp.inserted_id})
    return created_emp

@router.delete("/employees/{id}")
async def delete_employee(id: str, db = Depends(get_database)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid ID")
        
    result = await db["employees"].delete_one({"_id": ObjectId(id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    return {"message": "Employee deleted"}
