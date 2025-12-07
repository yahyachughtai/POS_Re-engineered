from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from enum import Enum
from bson import ObjectId
from datetime import datetime
from .pyobjectid import PyObjectId

class PositionEnum(str, Enum):
    ADMIN = "Admin"
    CASHIER = "Cashier"

class LogEntry(BaseModel):
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    action: str

class EmployeeModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    username: str = Field(..., min_length=3)
    name: str
    password: str # Hashed
    position: PositionEnum
    logs: List[LogEntry] = []

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "username": "jdoe",
                "name": "John Doe",
                "password": "hashed_secret",
                "position": "Cashier"
            }
        }
    )
